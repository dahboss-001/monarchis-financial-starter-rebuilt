"use client";
import { useMemo, useState, useSyncExternalStore } from "react";
import {
  BUDGET_NOTICE, BUDGET_STORAGE_KEY, MAX_BUDGET_ENTRIES, currentMonthKey,
  entriesToCsv, monthKey, parseEntries, summariseMonth, validateEntry,
  type BudgetEntry, type BudgetKind,
} from "@/lib/budget-tracker";

const fmt = (n: number) => n.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const newId = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `b-${Date.now()}-${Math.random().toString(36).slice(2)}`);
const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

export default function BudgetTracker() {
  const [month, setMonth] = useState(currentMonthKey());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [label, setLabel] = useState("");
  const [kind, setKind] = useState<BudgetKind>("expense");
  const [category, setCategory] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(todayISO());
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  const [, setTick] = useState(0);
  const raw = useSyncExternalStore(
    (cb) => { window.addEventListener("storage", cb); return () => window.removeEventListener("storage", cb); },
    () => localStorage.getItem(BUDGET_STORAGE_KEY) ?? "[]",
    () => null);
  const loaded = raw !== null;
  const entries = useMemo(() => { try { return parseEntries(JSON.parse(raw ?? "[]")); } catch { return []; } }, [raw]);
  function persist(next: BudgetEntry[], message: string) {
    let saved = true;
    try { localStorage.setItem(BUDGET_STORAGE_KEY, JSON.stringify(next)); } catch { saved = false; }
    setTick((t) => t + 1);
    setStatus(saved ? message : "This browser refused local storage, so the change was not saved on this device.");
  }
  const summary = useMemo(() => summariseMonth(entries, month), [entries, month]);
  const monthEntries = useMemo(
    () => entries.filter((e) => monthKey(e.date) === month).sort((a, b) => b.date.localeCompare(a.date) || a.label.localeCompare(b.label)),
    [entries, month]);
  const categories = useMemo(() => [...new Set(entries.map((e) => e.category))].sort(), [entries]);

  function resetForm() { setEditingId(null); setLabel(""); setKind("expense"); setCategory(""); setAmount(""); setDate(todayISO()); setError(""); }
  function submit() {
    setError("");
    if (!editingId && entries.length >= MAX_BUDGET_ENTRIES) {
      setError(`This device already holds the maximum of ${MAX_BUDGET_ENTRIES} entries. Delete some before adding more.`);
      return;
    }
    const r = validateEntry({ id: editingId ?? newId(), label, kind, category, amount, date });
    if (!r.ok) { setError(r.errors.join(" ")); return; }
    const next = editingId ? entries.map((e) => (e.id === editingId ? r.value : e)) : [...entries, r.value];
    persist(next, editingId ? `Entry “${r.value.label}” updated on this device.` : `Entry “${r.value.label}” saved on this device.`);
    setMonth(monthKey(r.value.date) || month);
    resetForm();
  }
  function edit(e: BudgetEntry) {
    setEditingId(e.id); setLabel(e.label); setKind(e.kind); setCategory(e.category);
    setAmount(String(e.amount)); setDate(e.date); setError("");
    setStatus(`Editing “${e.label}”.`);
  }
  function remove(e: BudgetEntry) {
    if (!window.confirm(`Delete “${e.label}” from this device? This cannot be undone.`)) return;
    persist(entries.filter((x) => x.id !== e.id), `Entry “${e.label}” deleted from this device.`);
    if (editingId === e.id) resetForm();
  }
  function clearAll() {
    if (!window.confirm(`Delete all ${entries.length} budget entries from this device? This cannot be undone.`)) return;
    persist([], "All budget entries deleted from this device.");
    resetForm();
  }
  function downloadCsv() {
    const blob = new Blob([entriesToCsv(monthEntries)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `monarchis-budget-${month}.csv`;
    document.body.appendChild(a); a.click(); a.remove();
    URL.revokeObjectURL(url);
    setStatus(`CSV for ${month} downloaded (${monthEntries.length} entries). It is your own device record, not a bank statement.`);
  }

  return (
    <section className="panel" aria-labelledby="budget-heading">
      <h2 id="budget-heading">Budget tracker (this browser only)</h2>
      <p className="notice" role="note">{BUDGET_NOTICE}</p>
      <p aria-live="polite">{status}</p>
      {error ? <p role="alert">{error}</p> : null}

      <h3>{editingId ? "Edit entry" : "Add entry"}</h3>
      <label>Label<input value={label} maxLength={80} onChange={(e) => setLabel(e.target.value)} placeholder="e.g. Groceries" /></label>
      <label>Kind
        <select value={kind} onChange={(e) => setKind(e.target.value as BudgetKind)}>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
      </label>
      <label>Category<input value={category} maxLength={40} list="budget-categories" onChange={(e) => setCategory(e.target.value)} placeholder="e.g. Food" /></label>
      <datalist id="budget-categories">{categories.map((c) => <option key={c} value={c} />)}</datalist>
      <label>Amount (plain number, no currency held by Monarchis)<input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="e.g. 25000" /></label>
      <label>Date<input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
      <button type="button" className="goldbtn" onClick={submit}>{editingId ? "Save changes" : "Add entry"}</button>
      {editingId ? <button type="button" className="outline" onClick={resetForm}>Cancel editing</button> : null}

      <div className="toolbar">
        <label>Month<input type="month" value={month} onChange={(e) => { if (e.target.value) setMonth(e.target.value); }} /></label>
        <button type="button" className="outline" onClick={downloadCsv} disabled={!monthEntries.length}>Download CSV (selected month)</button>
        <button type="button" className="outline" onClick={clearAll} disabled={!entries.length}>Clear all entries</button>
      </div>

      <div className="stats" aria-label={`Summary for ${month}`}>
        <div className="stat"><small>Recorded income ({summary.incomeCount})</small><strong>{fmt(summary.income)}</strong></div>
        <div className="stat"><small>Recorded expenses ({summary.expenseCount})</small><strong>{fmt(summary.expense)}</strong></div>
        <div className="stat"><small>Net of recorded entries (not a balance)</small><strong>{fmt(summary.net)}</strong></div>
        <div className="stat"><small>Entries this month</small><strong>{summary.count}</strong></div>
      </div>

      <h3>Category breakdown for {month}</h3>
      {summary.byCategory.length ? (
        <div className="table-wrap"><table>
          <caption className="sr-only">Totals by category for {month}</caption>
          <thead><tr><th scope="col">Category</th><th scope="col">Kind</th><th scope="col">Entries</th><th scope="col">Total</th></tr></thead>
          <tbody>{summary.byCategory.map((c) => (
            <tr key={`${c.kind}-${c.category}`}><td>{c.category}</td><td>{c.kind}</td><td>{c.count}</td><td>{fmt(c.total)}</td></tr>
          ))}</tbody>
        </table></div>
      ) : <p className="empty-state">No entries recorded for {month} yet.</p>}

      <h3>Entries for {month}</h3>
      {!loaded ? <p className="muted">Loading entries stored on this device…</p>
        : monthEntries.length ? (
          <ul className="checklist">
            {monthEntries.map((e) => (
              <li key={e.id}>
                <strong>{e.label}</strong> <span className="status-pill">{e.kind}</span><br />
                {e.date} · {e.category} · {fmt(e.amount)}{" "}
                <button type="button" className="outline" onClick={() => edit(e)}>Edit</button>{" "}
                <button type="button" className="outline" onClick={() => remove(e)}>Delete</button>
              </li>
            ))}
          </ul>
        ) : <p className="empty-state">Nothing here yet. Entries you add stay on this device only.</p>}
      <p className="muted">{entries.length} of {MAX_BUDGET_ENTRIES} entries stored on this device.</p>
    </section>
  );
}
