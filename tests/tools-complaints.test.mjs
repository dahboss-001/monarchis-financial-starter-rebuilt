import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {
  INVOICE_NOTICE,
  MAX_INVOICE_ITEMS,
  calculateInvoice,
  formatMoney,
  invoiceToText,
  normaliseCurrency,
} from "../lib/invoice.ts";
import {
  COMPLAINTS_CHANNEL_NOTICE,
  COMPLAINT_CATEGORIES,
  COMPLAINT_DRAFT_NOTICE,
  COMPLAINT_SECRET_WARNING,
  buildComplaintDraft,
} from "../lib/complaints.ts";

const read = (path) => fs.readFileSync(path, "utf8");

test("invoice arithmetic: subtotal, discount first, then tax on discounted amount", () => {
  const totals = calculateInvoice({
    items: [
      { description: "Design work", quantity: 2, unitPrice: 25000 },
      { description: "Hosting setup", quantity: 1, unitPrice: 10000 },
    ],
    discountPercent: 10,
    taxPercent: 7.5,
  });
  assert.deepEqual(totals.lines.map((line) => line.amount), [50000, 10000]);
  assert.equal(totals.subtotal, 60000);
  assert.equal(totals.discountAmount, 6000);
  assert.equal(totals.taxableAmount, 54000);
  assert.equal(totals.taxAmount, 4050);
  assert.equal(totals.total, 58050);

  const plain = calculateInvoice({
    items: [{ description: "Item", quantity: 3, unitPrice: 33.333 }],
    discountPercent: 0,
    taxPercent: 0,
  });
  assert.equal(plain.subtotal, 100);
  assert.equal(plain.total, 100);
});

test("invoice validation is bounded and rejects non-finite numbers", () => {
  const base = { items: [{ description: "Item", quantity: 1, unitPrice: 100 }], taxPercent: 0, discountPercent: 0 };
  assert.throws(() => calculateInvoice({ ...base, items: [] }), /at least one line item/);
  assert.throws(
    () => calculateInvoice({ ...base, items: Array.from({ length: MAX_INVOICE_ITEMS + 1 }, () => base.items[0]) }),
    /at most 50 line items/,
  );
  assert.throws(() => calculateInvoice({ ...base, items: [{ description: "x", quantity: 0, unitPrice: 1 }] }), /quantity/);
  assert.throws(() => calculateInvoice({ ...base, items: [{ description: "x", quantity: Number.NaN, unitPrice: 1 }] }), /quantity/);
  assert.throws(() => calculateInvoice({ ...base, items: [{ description: "x", quantity: 1, unitPrice: -1 }] }), /unit price/);
  assert.throws(() => calculateInvoice({ ...base, items: [{ description: "x", quantity: 1, unitPrice: Infinity }] }), /unit price/);
  assert.throws(() => calculateInvoice({ ...base, items: [{ description: "x".repeat(201), quantity: 1, unitPrice: 1 }] }), /200 characters/);
  assert.throws(() => calculateInvoice({ ...base, taxPercent: 101 }), /Tax percent/);
  assert.throws(() => calculateInvoice({ ...base, discountPercent: -1 }), /Discount percent/);
  assert.throws(() => calculateInvoice({ ...base, taxPercent: Number.NaN }), /Tax percent/);
});

test("formatMoney requires a user-entered three-letter currency code", () => {
  assert.equal(normaliseCurrency(" ngn "), "NGN");
  assert.match(formatMoney(1234.5, "ngn"), /NGN/);
  assert.match(formatMoney(1234.5, "NGN"), /1,234\.50/);
  assert.match(formatMoney(10, "ZZZ"), /^ZZZ\s10\.00$/);
  assert.throws(() => formatMoney(10, "NG"), /three-letter/);
  assert.throws(() => formatMoney(10, "NGNN"), /three-letter/);
  assert.throws(() => formatMoney(10, "N1N"), /three-letter/);
  assert.throws(() => formatMoney(Number.NaN, "NGN"));
  assert.throws(() => formatMoney(Infinity, "NGN"));
});

test("invoiceToText renders a plain-text document that disclaims payment processing", () => {
  const text = invoiceToText({
    businessName: "Adaeze Design Studio",
    clientName: "Client Ltd",
    invoiceNumber: "INV-001",
    issueDate: "2026-12-19",
    dueDate: "2027-01-02",
    currency: "ngn",
    items: [{ description: "Design work", quantity: 2, unitPrice: 25000 }],
    discountPercent: 0,
    taxPercent: 7.5,
    notes: "Thank you.",
  });
  assert.match(text, /INVOICE INV-001/);
  assert.match(text, /From: Adaeze Design Studio/);
  assert.match(text, /Billed to: Client Ltd/);
  assert.match(text, /Issue date: 2026-12-19/);
  assert.match(text, /Due date: 2027-01-02/);
  assert.match(text, /Design work: 2 x .*50,000\.00/);
  assert.match(text, /Subtotal: .*50,000\.00/);
  assert.match(text, /Tax \(7\.5%\): .*3,750\.00/);
  assert.match(text, /Total due: .*53,750\.00/);
  assert.match(text, /Monarchis does not process payment for this invoice/);
  assert.match(text, /does not hold or move the money/);
  assert.match(INVOICE_NOTICE, /Monarchis does not process payment for invoices/);
  assert.match(INVOICE_NOTICE, /does not collect money/);

  const bare = invoiceToText({
    currency: "USD",
    items: [{ description: "Item", quantity: 1, unitPrice: 10 }],
    taxPercent: 0,
    discountPercent: 0,
  });
  assert.match(bare, /^INVOICE\n/);
  assert.doesNotMatch(bare, /Discount \(/);
  assert.doesNotMatch(bare, /Tax \(/);

  assert.throws(
    () => invoiceToText({ currency: "NGN", items: [{ description: " ", quantity: 1, unitPrice: 1 }], taxPercent: 0, discountPercent: 0 }),
    /needs a description/,
  );
  assert.throws(
    () => invoiceToText({ currency: "naira", items: [{ description: "x", quantity: 1, unitPrice: 1 }], taxPercent: 0, discountPercent: 0 }),
    /three-letter/,
  );
  assert.throws(
    () => invoiceToText({ currency: "NGN", issueDate: "2026-02-30", items: [{ description: "x", quantity: 1, unitPrice: 1 }], taxPercent: 0, discountPercent: 0 }),
    /not a real calendar date/,
  );
  assert.throws(
    () => invoiceToText({ currency: "NGN", businessName: "x".repeat(121), items: [{ description: "x", quantity: 1, unitPrice: 1 }], taxPercent: 0, discountPercent: 0 }),
    /120 characters/,
  );
});

test("complaint draft is structured, allowlisted and clearly not a submission", () => {
  assert.ok(COMPLAINT_CATEGORIES.length >= 5);
  assert.ok(COMPLAINT_CATEGORIES.some((c) => c.value === "other"));
  const draft = buildComplaintDraft({
    category: "support-service",
    whatHappened: "My support ticket was closed without an answer.",
    when: "18 December 2026",
    desiredOutcome: "An answer to my original question.",
    reference: "Ticket 42",
  });
  assert.match(draft, /COMPLAINT DRAFT — not submitted/);
  assert.match(draft, /Category: Support service/);
  assert.match(draft, /Reference: Ticket 42/);
  assert.match(draft, /When it happened: 18 December 2026/);
  assert.match(draft, /What happened:\nMy support ticket was closed/);
  assert.match(draft, /What I would like to happen:\nAn answer/);
  assert.match(draft, /No verified complaints channel is configured yet/);
  assert.match(draft, /did not submit a complaint/);

  const minimal = buildComplaintDraft({ category: "other", whatHappened: "Something broke." });
  assert.doesNotMatch(minimal, /Reference:/);
  assert.doesNotMatch(minimal, /What I would like/);
});

test("complaint validation caps fields and refuses secret-looking numbers", () => {
  assert.throws(() => buildComplaintDraft({ category: "made-up", whatHappened: "x" }), /category from the list/);
  assert.throws(() => buildComplaintDraft({ category: "other", whatHappened: "  " }), /What happened is required/);
  assert.throws(
    () => buildComplaintDraft({ category: "other", whatHappened: "x".repeat(2001) }),
    /2000 characters/,
  );
  assert.throws(
    () => buildComplaintDraft({ category: "other", whatHappened: "x", when: "y".repeat(121) }),
    /120 characters/,
  );
  assert.throws(
    () => buildComplaintDraft({ category: "other", whatHappened: "x", desiredOutcome: "y".repeat(501) }),
    /500 characters/,
  );
  assert.throws(
    () => buildComplaintDraft({ category: "other", whatHappened: "x", reference: "y".repeat(81) }),
    /80 characters/,
  );
  assert.throws(
    () => buildComplaintDraft({ category: "other", whatHappened: "My card is 1234 5678 9012 3456 please help" }),
    /full card or ID number/,
  );
  assert.match(COMPLAINT_SECRET_WARNING, /Never include a password, PIN, one-time code, full card number or full ID number/);
  assert.match(COMPLAINTS_CHANNEL_NOTICE, /No verified complaints channel is configured yet/);
  assert.match(COMPLAINTS_CHANNEL_NOTICE, /support tickets/);
  assert.match(COMPLAINT_DRAFT_NOTICE, /draft is not a submission/);
  assert.match(COMPLAINT_DRAFT_NOTICE, /nothing is sent/);
  assert.match(COMPLAINT_DRAFT_NOTICE, /nothing is stored/);
});

test("invoice page and generator are honest: document only, no payment collection", () => {
  const page = read("app/tools/invoice/page.tsx");
  assert.match(page, /PublicPage/);
  assert.match(page, /does not process payment for invoices/);
  assert.match(page, /no pay button, no payment link/);
  const component = read("components/InvoiceGenerator.tsx");
  assert.match(component, /INVOICE_NOTICE/);
  assert.match(component, /no payment collection/);
  assert.match(component, /window\.print\(\)/);
  assert.match(component, /navigator\.clipboard\.writeText/);
  assert.match(component, /"monarchis-invoice-draft"/);
  assert.match(component, /Save draft in this browser/);
  assert.match(component, /Clear draft/);
  assert.match(component, /Add line item/);
  assert.doesNotMatch(component, /fetch\(/);
});

test("complaints page is honest about the missing channel and support tickets", () => {
  const page = read("app/complaints/page.tsx");
  assert.match(page, /PublicPage/);
  assert.match(page, /no verified complaints channel is configured yet/i);
  assert.match(page, /draft is not a submission/);
  assert.match(page, /\/dashboard\/support/);
  assert.match(page, /support tickets/);
  assert.match(page, /COMPLAINT_SECRET_WARNING/);
  assert.match(page, /no complaints team, case number, response-time promise/);
  assert.doesNotMatch(page, /hello@monarchis\.example/);
});

test("contact page keeps the placeholder warning prominent and invents no channel", () => {
  const page = read("app/contact/page.tsx");
  assert.match(page, /hello@monarchis\.example/);
  assert.match(page, /Placeholder warning/);
  assert.match(page, /not a verified Monarchis mailbox/);
  assert.match(page, /Do not send\s+personal, financial or account information to it/);
  assert.match(page, /no verified public contact email/i);
  assert.match(page, /support\s+tickets in the dashboard/);
  assert.match(page, /ContactDraft/);
  assert.doesNotMatch(page, /mailto:/);
  assert.doesNotMatch(page, /Response time/);
});

test("complaint and contact draft builders send and store nothing", () => {
  for (const path of ["components/ComplaintDraft.tsx", "components/ContactDraft.tsx"]) {
    const component = read(path);
    assert.doesNotMatch(component, /fetch\(/, path);
    assert.doesNotMatch(component, /localStorage/, path);
    assert.doesNotMatch(component, /sessionStorage/, path);
    assert.match(component, /navigator\.clipboard\.writeText/, path);
    assert.match(component, /nothing/i, path);
  }
  const contact = read("components/ContactDraft.tsx");
  assert.match(contact, /CONTACT_ENQUIRY_TYPES/);
  assert.match(contact, /no verified Monarchis email address or contact channel yet/);
  assert.match(contact, /cannot be sent from this page/);
  assert.match(contact, /support tickets/);
  assert.match(contact, /COMPLAINT_SECRET_WARNING/);
  const complaint = read("components/ComplaintDraft.tsx");
  assert.match(complaint, /COMPLAINTS_CHANNEL_NOTICE/);
  assert.match(complaint, /not submitted/);
});
