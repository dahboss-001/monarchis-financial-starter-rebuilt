// Browser-local invoice arithmetic. This builds a document only: Monarchis
// is a demo, holds no money, and does not collect, process or guarantee
// payment for any invoice created here. Nothing entered is sent anywhere;
// the only storage is an optional draft the user explicitly saves in their
// own browser (see components/InvoiceGenerator.tsx).
export const INVOICE_NOTICE =
  "Document only: this tool creates invoice text in your browser. " +
  "Monarchis does not process payment for invoices, does not collect money " +
  "from your client, and does not hold, move or guarantee any payment. " +
  "How and when you are paid is between you and your client.";

export const INVOICE_TAX_NOTICE =
  "Tax and discount percentages are chosen by you. This is arithmetic, not " +
  "tax, accounting or legal advice — check the tax rules that apply to you " +
  "before issuing an invoice.";

export const MAX_INVOICE_ITEMS = 50;
export const MAX_DESCRIPTION_LENGTH = 200;
export const MAX_NAME_LENGTH = 120;
export const MAX_INVOICE_NUMBER_LENGTH = 40;
export const MAX_NOTES_LENGTH = 500;

const MAX_QUANTITY = 1_000_000;
const MAX_UNIT_PRICE = 1_000_000_000;
const MAX_AMOUNT = 1e15;

export type InvoiceLineItem = {
  description: string;
  quantity: number;
  unitPrice: number;
};

export type InvoiceLine = InvoiceLineItem & { amount: number };

export type InvoiceTotals = {
  lines: InvoiceLine[];
  subtotal: number;
  discountPercent: number;
  discountAmount: number;
  /** Subtotal after discount; tax is worked out on this amount. */
  taxableAmount: number;
  taxPercent: number;
  taxAmount: number;
  total: number;
};

export type InvoiceInput = {
  businessName?: string;
  clientName?: string;
  invoiceNumber?: string;
  /** YYYY-MM-DD, optional. */
  issueDate?: string;
  /** YYYY-MM-DD, optional. */
  dueDate?: string;
  /** Three-letter currency code typed by the user, e.g. NGN, USD, GBP. */
  currency: string;
  items: InvoiceLineItem[];
  taxPercent: number;
  discountPercent: number;
  notes?: string;
};

function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function boundedNumber(
  name: string,
  value: number,
  { min, max, exclusiveMin = false }: { min: number; max: number; exclusiveMin?: boolean },
): number {
  if (
    !Number.isFinite(value) ||
    value > max ||
    (exclusiveMin ? value <= min : value < min)
  ) {
    throw new Error(
      `${name} must be a number ${exclusiveMin ? "above" : "of at least"} ${min} and at most ${max}.`,
    );
  }
  return value;
}

function percent(name: string, value: number): number {
  return boundedNumber(name, value, { min: 0, max: 100 });
}

function cappedText(name: string, value: string | undefined, max: number): string {
  const text = (value ?? "").trim();
  if (text.length > max) {
    throw new Error(`${name} must be ${max} characters or fewer.`);
  }
  return text;
}

/** Normalises a user-typed currency code; must be exactly three letters. */
export function normaliseCurrency(currency: string): string {
  const code = (currency ?? "").trim().toUpperCase();
  if (!/^[A-Z]{3}$/.test(code)) {
    throw new Error("Currency must be a three-letter code, e.g. NGN, USD or GBP.");
  }
  return code;
}

/**
 * Formats an amount with the user-entered three-letter currency code.
 * Unknown codes still format as "CODE 1,234.50" rather than failing.
 */
export function formatMoney(amount: number, currency: string): string {
  const code = normaliseCurrency(currency);
  if (!Number.isFinite(amount) || Math.abs(amount) > MAX_AMOUNT) {
    throw new Error("Amount is too large to format.");
  }
  try {
    return new Intl.NumberFormat("en-GB", {
      style: "currency",
      currency: code,
    }).format(amount);
  } catch {
    const plain = new Intl.NumberFormat("en-GB", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
    return `${code} ${plain}`;
  }
}

function validateItems(items: InvoiceLineItem[]): InvoiceLineItem[] {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error("Add at least one line item.");
  }
  if (items.length > MAX_INVOICE_ITEMS) {
    throw new Error(`An invoice can have at most ${MAX_INVOICE_ITEMS} line items.`);
  }
  return items.map((item, index) => {
    const description = cappedText(
      `Line ${index + 1} description`,
      item?.description,
      MAX_DESCRIPTION_LENGTH,
    );
    const quantity = boundedNumber(`Line ${index + 1} quantity`, item?.quantity, {
      min: 0,
      max: MAX_QUANTITY,
      exclusiveMin: true,
    });
    const unitPrice = boundedNumber(`Line ${index + 1} unit price`, item?.unitPrice, {
      min: 0,
      max: MAX_UNIT_PRICE,
    });
    return { description, quantity, unitPrice };
  });
}

/**
 * Invoice totals: line amounts, subtotal, then the user-chosen discount
 * percent, then the user-chosen tax percent on the discounted amount.
 * Each stage is rounded to two decimal places. Descriptions may be blank
 * here so totals can update live while typing; invoiceToText requires them.
 */
export function calculateInvoice(input: {
  items: InvoiceLineItem[];
  taxPercent: number;
  discountPercent: number;
}): InvoiceTotals {
  const items = validateItems(input.items);
  const taxPercent = percent("Tax percent", input.taxPercent);
  const discountPercent = percent("Discount percent", input.discountPercent);
  const lines = items.map((item) => ({
    ...item,
    amount: roundMoney(item.quantity * item.unitPrice),
  }));
  const subtotal = roundMoney(lines.reduce((sum, line) => sum + line.amount, 0));
  if (subtotal > MAX_AMOUNT) {
    throw new Error("Invoice subtotal is too large.");
  }
  const discountAmount = roundMoney((subtotal * discountPercent) / 100);
  const taxableAmount = roundMoney(subtotal - discountAmount);
  const taxAmount = roundMoney((taxableAmount * taxPercent) / 100);
  const total = roundMoney(taxableAmount + taxAmount);
  return {
    lines,
    subtotal,
    discountPercent,
    discountAmount,
    taxableAmount,
    taxPercent,
    taxAmount,
    total,
  };
}

function validDate(name: string, value: string | undefined): string {
  const date = (value ?? "").trim();
  if (!date) return "";
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!match) {
    throw new Error(`${name} must be a date in YYYY-MM-DD format.`);
  }
  const parsed = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  if (
    parsed.getUTCFullYear() !== Number(match[1]) ||
    parsed.getUTCMonth() !== Number(match[2]) - 1 ||
    parsed.getUTCDate() !== Number(match[3])
  ) {
    throw new Error(`${name} is not a real calendar date.`);
  }
  return date;
}

/**
 * Plain-text rendering of the invoice, for copying or printing. Requires a
 * description on every line. The footer states plainly that Monarchis does
 * not process payment for the invoice.
 */
export function invoiceToText(input: InvoiceInput): string {
  const currency = normaliseCurrency(input.currency);
  const businessName = cappedText("Business name", input.businessName, MAX_NAME_LENGTH);
  const clientName = cappedText("Client name", input.clientName, MAX_NAME_LENGTH);
  const invoiceNumber = cappedText(
    "Invoice number",
    input.invoiceNumber,
    MAX_INVOICE_NUMBER_LENGTH,
  );
  const notes = cappedText("Notes", input.notes, MAX_NOTES_LENGTH);
  const issueDate = validDate("Issue date", input.issueDate);
  const dueDate = validDate("Due date", input.dueDate);
  const totals = calculateInvoice(input);
  for (const [index, line] of totals.lines.entries()) {
    if (!line.description) {
      throw new Error(`Line ${index + 1} needs a description.`);
    }
  }
  const money = (amount: number) => formatMoney(amount, currency);
  const out: string[] = [];
  out.push(invoiceNumber ? `INVOICE ${invoiceNumber}` : "INVOICE");
  if (businessName) out.push(`From: ${businessName}`);
  if (clientName) out.push(`Billed to: ${clientName}`);
  if (issueDate) out.push(`Issue date: ${issueDate}`);
  if (dueDate) out.push(`Due date: ${dueDate}`);
  out.push(`Currency: ${currency}`);
  out.push("");
  for (const line of totals.lines) {
    out.push(
      `- ${line.description}: ${line.quantity} x ${money(line.unitPrice)} = ${money(line.amount)}`,
    );
  }
  out.push("");
  out.push(`Subtotal: ${money(totals.subtotal)}`);
  if (totals.discountPercent > 0) {
    out.push(
      `Discount (${totals.discountPercent}%): -${money(totals.discountAmount)}`,
    );
  }
  if (totals.taxPercent > 0) {
    out.push(`Tax (${totals.taxPercent}%): ${money(totals.taxAmount)}`);
  }
  out.push(`Total due: ${money(totals.total)}`);
  if (notes) {
    out.push("");
    out.push(`Notes: ${notes}`);
  }
  out.push("");
  out.push(
    "Created with the Monarchis invoice tool (demo). Monarchis does not " +
      "process payment for this invoice and does not hold or move the money; " +
      "payment is arranged directly between the parties named above.",
  );
  return out.join("\n");
}
