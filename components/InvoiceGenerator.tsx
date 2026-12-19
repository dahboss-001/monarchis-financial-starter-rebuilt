"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  INVOICE_NOTICE,
  INVOICE_TAX_NOTICE,
  MAX_INVOICE_ITEMS,
  calculateInvoice,
  formatMoney,
  invoiceToText,
  type InvoiceInput,
} from "@/lib/invoice";

const DRAFT_KEY = "monarchis-invoice-draft";

type ItemRow = { id: number; description: string; quantity: string; unitPrice: string };

type DraftState = {
  businessName: string;
  clientName: string;
  invoiceNumber: string;
  issueDate: string;
  dueDate: string;
  currency: string;
  taxPercent: string;
  discountPercent: string;
  notes: string;
  items: Array<{ description: string; quantity: string; unitPrice: string }>;
};

const blankItem = (id: number): ItemRow => ({ id, description: "", quantity: "1", unitPrice: "" });

function isDraftState(value: unknown): value is DraftState {
  if (typeof value !== "object" || value === null) return false;
  const draft = value as Record<string, unknown>;
  const textFields = [
    "businessName", "clientName", "invoiceNumber", "issueDate", "dueDate",
    "currency", "taxPercent", "discountPercent", "notes",
  ];
  if (!textFields.every((field) => typeof draft[field] === "string")) return false;
  if (!Array.isArray(draft.items) || draft.items.length === 0) return false;
  return draft.items.every(
    (item) =>
      typeof item === "object" &&
      item !== null &&
      typeof (item as Record<string, unknown>).description === "string" &&
      typeof (item as Record<string, unknown>).quantity === "string" &&
      typeof (item as Record<string, unknown>).unitPrice === "string",
  );
}

export default function InvoiceGenerator() {
  const nextId = useRef(2);
  const [businessName, setBusinessName] = useState("");
  const [clientName, setClientName] = useState("");
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [issueDate, setIssueDate] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [currency, setCurrency] = useState("NGN");
  const [taxPercent, setTaxPercent] = useState("0");
  const [discountPercent, setDiscountPercent] = useState("0");
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState<ItemRow[]>([blankItem(1)]);
  const [status, setStatus] = useState("");
  const [copyError, setCopyError] = useState("");

  // Restore a draft only if the user previously chose to save one here.
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(DRAFT_KEY);
      if (!saved) return;
      const parsed: unknown = JSON.parse(saved);
      if (!isDraftState(parsed)) return;
      const restore = () => {
      setBusinessName(parsed.businessName);
      setClientName(parsed.clientName);
      setInvoiceNumber(parsed.invoiceNumber);
      setIssueDate(parsed.issueDate);
      setDueDate(parsed.dueDate);
      setCurrency(parsed.currency);
      setTaxPercent(parsed.taxPercent);
      setDiscountPercent(parsed.discountPercent);
      setNotes(parsed.notes);
      setItems(
        parsed.items.slice(0, MAX_INVOICE_ITEMS).map((item) => ({
          id: nextId.current++,
          description: item.description,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
        })),
      );
      setStatus("Saved draft restored from this browser.");
      };
      requestAnimationFrame(restore);
    } catch {
      // A corrupt or unavailable draft is ignored; the form stays blank.
    }
  }, []);

  const invoiceInput: InvoiceInput = useMemo(
    () => ({
      businessName,
      clientName,
      invoiceNumber,
      issueDate,
      dueDate,
      currency,
      taxPercent: Number(taxPercent),
      discountPercent: Number(discountPercent),
      notes,
      items: items.map((item) => ({
        description: item.description,
        quantity: Number(item.quantity),
        unitPrice: Number(item.unitPrice),
      })),
    }),
    [businessName, clientName, invoiceNumber, issueDate, dueDate, currency, taxPercent, discountPercent, notes, items],
  );

  const totals = useMemo(() => {
    try {
      return { result: calculateInvoice(invoiceInput), error: "" };
    } catch (e) {
      return { result: null, error: e instanceof Error ? e.message : "Check the numbers." };
    }
  }, [invoiceInput]);

  const preview = useMemo(() => {
    try {
      return { text: invoiceToText(invoiceInput), error: "" };
    } catch (e) {
      return { text: "", error: e instanceof Error ? e.message : "Complete the invoice to preview it." };
    }
  }, [invoiceInput]);

  const money = (amount: number) => {
    try {
      return formatMoney(amount, currency);
    } catch {
      return amount.toFixed(2);
    }
  };

  function updateItem(id: number, patch: Partial<ItemRow>) {
    setItems((rows) => rows.map((row) => (row.id === id ? { ...row, ...patch } : row)));
  }

  function addItem() {
    setItems((rows) =>
      rows.length >= MAX_INVOICE_ITEMS ? rows : [...rows, blankItem(nextId.current++)],
    );
  }

  function removeItem(id: number) {
    setItems((rows) => (rows.length <= 1 ? rows : rows.filter((row) => row.id !== id)));
  }

  async function copyAsText() {
    setCopyError("");
    setStatus("");
    if (!preview.text) {
      setCopyError(preview.error);
      return;
    }
    try {
      await navigator.clipboard.writeText(preview.text);
      setStatus("Invoice copied as text. Paste it wherever you send invoices.");
    } catch {
      setCopyError("Copying failed in this browser. Select the preview text and copy it manually.");
    }
  }

  function saveDraft() {
    setCopyError("");
    const draft: DraftState = {
      businessName, clientName, invoiceNumber, issueDate, dueDate,
      currency, taxPercent, discountPercent, notes,
      items: items.map(({ description, quantity, unitPrice }) => ({ description, quantity, unitPrice })),
    };
    try {
      window.localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
      setStatus(
        "Draft saved in this browser only. It is not sent to Monarchis. " +
          "Clear it when you are done, especially on a shared device.",
      );
    } catch {
      setCopyError("This browser would not save the draft. Copy the invoice text instead.");
    }
  }

  function clearDraft() {
    try {
      window.localStorage.removeItem(DRAFT_KEY);
    } catch {
      // Nothing else to do; the form is still reset below.
    }
    setBusinessName("");
    setClientName("");
    setInvoiceNumber("");
    setIssueDate("");
    setDueDate("");
    setCurrency("NGN");
    setTaxPercent("0");
    setDiscountPercent("0");
    setNotes("");
    setItems([blankItem(nextId.current++)]);
    setCopyError("");
    setStatus("Draft cleared from this browser and the form reset.");
  }

  return (
    <>
      <p className="notice">{INVOICE_NOTICE}</p>
      <div className="calc-grid">
        <section className="panel" aria-labelledby="invoice-details-heading">
          <h2 id="invoice-details-heading">Invoice details</h2>
          <div className="field-grid">
            <label>
              Your business name
              <input value={businessName} maxLength={120} onChange={(e) => setBusinessName(e.target.value)} placeholder="e.g. Adaeze Design Studio" />
            </label>
            <label>
              Client name
              <input value={clientName} maxLength={120} onChange={(e) => setClientName(e.target.value)} placeholder="Who is being billed?" />
            </label>
            <label>
              Invoice number
              <input value={invoiceNumber} maxLength={40} onChange={(e) => setInvoiceNumber(e.target.value)} placeholder="e.g. INV-001" />
            </label>
            <label>
              Currency (three-letter code)
              <input value={currency} maxLength={3} onChange={(e) => setCurrency(e.target.value.toUpperCase())} placeholder="NGN" />
            </label>
            <label>
              Issue date
              <input type="date" value={issueDate} onChange={(e) => setIssueDate(e.target.value)} />
            </label>
            <label>
              Due date
              <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            </label>
            <label>
              Discount percent you choose
              <input inputMode="decimal" value={discountPercent} onChange={(e) => setDiscountPercent(e.target.value)} />
            </label>
            <label>
              Tax percent you choose
              <input inputMode="decimal" value={taxPercent} onChange={(e) => setTaxPercent(e.target.value)} />
            </label>
          </div>
          <p className="muted">
            Discount is taken off first, then tax is worked out on the
            discounted amount. {INVOICE_TAX_NOTICE}
          </p>

          <h3>Line items</h3>
          {items.map((item, index) => (
            <div className="field-grid" key={item.id}>
              <label className="span-two">
                {`Line ${index + 1} description`}
                <input
                  value={item.description}
                  maxLength={200}
                  onChange={(e) => updateItem(item.id, { description: e.target.value })}
                  placeholder="What was supplied?"
                />
              </label>
              <label>
                Quantity
                <input
                  inputMode="decimal"
                  value={item.quantity}
                  onChange={(e) => updateItem(item.id, { quantity: e.target.value })}
                />
              </label>
              <label>
                Unit price
                <input
                  inputMode="decimal"
                  value={item.unitPrice}
                  onChange={(e) => updateItem(item.id, { unitPrice: e.target.value })}
                  placeholder="e.g. 25000"
                />
              </label>
              <button
                type="button"
                className="outline"
                onClick={() => removeItem(item.id)}
                disabled={items.length <= 1}
              >
                {`Remove line ${index + 1}`}
              </button>
            </div>
          ))}
          <button
            type="button"
            className="outline"
            onClick={addItem}
            disabled={items.length >= MAX_INVOICE_ITEMS}
          >
            Add line item
          </button>

          <label className="field">
            Notes (optional)
            <textarea
              value={notes}
              maxLength={500}
              rows={3}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Payment details you agree directly with your client."
            />
          </label>
          <p className="muted">
            Do not put a password, PIN or one-time code in the notes. If you
            add your own payment details, you are sharing them with whoever
            receives the invoice — Monarchis never receives or processes the
            payment.
          </p>
        </section>

        <section className="panel" aria-labelledby="invoice-totals-heading">
          <h2 id="invoice-totals-heading">Totals and preview</h2>
          {totals.error ? <p role="alert">{totals.error}</p> : null}
          {totals.result ? (
            <div className="calc-result" aria-live="polite">
              <h3>Total due: {money(totals.result.total)}</h3>
              <ul>
                <li>Subtotal: {money(totals.result.subtotal)}</li>
                {totals.result.discountPercent > 0 ? (
                  <li>Discount ({totals.result.discountPercent}%): −{money(totals.result.discountAmount)}</li>
                ) : null}
                {totals.result.taxPercent > 0 ? (
                  <li>Tax ({totals.result.taxPercent}%): {money(totals.result.taxAmount)}</li>
                ) : null}
              </ul>
            </div>
          ) : null}

          {preview.text ? (
            <div className="table-wrap">
              <pre>{preview.text}</pre>
            </div>
          ) : (
            <p className="muted">Preview appears here once every line has a description and valid numbers. {preview.error}</p>
          )}

          {copyError ? <p role="alert">{copyError}</p> : null}
          {status ? <p aria-live="polite">{status}</p> : null}
          <div className="cta-row">
            <button type="button" className="goldbtn" onClick={copyAsText}>
              Copy invoice as text
            </button>
            <button type="button" className="outline" onClick={() => window.print()}>
              Print / save as PDF
            </button>
          </div>
          <p className="muted">
            Printing prints this page from your browser; nothing is uploaded.
            There is no payment collection here — sending the invoice and
            being paid happen outside Monarchis.
          </p>
          <div className="cta-row">
            <button type="button" className="outline" onClick={saveDraft}>
              Save draft in this browser
            </button>
            <button type="button" className="outline" onClick={clearDraft}>
              Clear draft
            </button>
          </div>
          <p className="muted">
            Saving is optional and stays on this device under the key
            &quot;monarchis-invoice-draft&quot;. Monarchis cannot see it.
          </p>
        </section>
      </div>
    </>
  );
}
