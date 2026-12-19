"use client";
import { useMemo, useState, useSyncExternalStore } from "react";
import {
  MAX_REMINDERS, REMINDERS_NOTICE, REMINDERS_STORAGE_KEY, advanceReminder,
  daysUntil, parseReminders, reminderStatus, sortReminders, validateReminder,
  type Reminder, type ReminderRepeat, type ReminderStatus,
} from "@/lib/reminders";

const fmt = (n: number) => n.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const newId = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `r-${Date.now()}-${Math.random().toString(36).slice(2)}`);
const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const STATUS_LABEL: Record<ReminderStatus, string> = { overdue: "Overdue", "due-soon": "Due soon", upcoming: "Upcoming" };
const REPEAT_LABEL: Record<ReminderRepeat, string> = { none: "One-off", monthly: "Repeats monthly", yearly: "Repeats yearly" };

export default function Reminders() {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [label, setLabel] = useState("");
  const [amount, setAmount] = useState("");
  const [dueDate, setDueDate] = useState(todayISO());
  const [repeat, setRepeat] = useState<ReminderRepeat>("none");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const today = todayISO();

  const [, setTick] = useState(0);
  const raw = useSyncExternalStore(
    (cb) => { window.addEventListener("storage", cb); return () => window.removeEventListener("storage", cb); },
    () => localStorage.getItem(REMINDERS_STORAGE_KEY) ?? "[]",
    () => null);
  const loaded = raw !== null;
  const reminders = useMemo(() => { try { return parseReminders(JSON.parse(raw ?? "[]")); } catch { return []; } }, [raw]);
  function persist(next: Reminder[], message: string) {
    let saved = true;
    try { localStorage.setItem(REMINDERS_STORAGE_KEY, JSON.stringify(next)); } catch { saved = false; }
    setTick((t) => t + 1);
    setStatus(saved ? message : "This browser refused local storage, so the change was not saved on this device.");
  }
  const sorted = useMemo(() => sortReminders(reminders, today), [reminders, today]);

  function resetForm() { setEditingId(null); setLabel(""); setAmount(""); setDueDate(todayISO()); setRepeat("none"); setNote(""); setError(""); }
  function submit() {
    setError("");
    if (!editingId && reminders.length >= MAX_REMINDERS) {
      setError(`This device already holds the maximum of ${MAX_REMINDERS} reminders. Delete some before adding more.`);
      return;
    }
    const r = validateReminder({ id: editingId ?? newId(), label, amount, dueDate, repeat, note });
    if (!r.ok) { setError(r.errors.join(" ")); return; }
    const next = editingId ? reminders.map((x) => (x.id === editingId ? r.value : x)) : [...reminders, r.value];
    persist(next, editingId ? `Reminder “${r.value.label}” updated on this device.` : `Reminder “${r.value.label}” saved on this device. No notification will be sent.`);
    resetForm();
  }
  function edit(r: Reminder) {
    setEditingId(r.id); setLabel(r.label); setAmount(r.amount === undefined ? "" : String(r.amount));
    setDueDate(r.dueDate); setRepeat(r.repeat); setNote(r.note); setError("");
    setStatus(`Editing “${r.label}”.`);
  }
  function markDone(r: Reminder) {
    const advanced = advanceReminder(r, today);
    if (advanced) {
      persist(reminders.map((x) => (x.id === r.id ? advanced : x)),
        `“${r.label}” marked done. Next occurrence ${advanced.dueDate} saved on this device; no notification will be sent.`);
    } else {
      persist(reminders.filter((x) => x.id !== r.id), `“${r.label}” marked done and removed from this device.`);
      if (editingId === r.id) resetForm();
    }
  }
  function remove(r: Reminder) {
    if (!window.confirm(`Delete reminder “${r.label}” from this device? This cannot be undone.`)) return;
    persist(reminders.filter((x) => x.id !== r.id), `Reminder “${r.label}” deleted from this device.`);
    if (editingId === r.id) resetForm();
  }
  function clearAll() {
    if (!window.confirm(`Delete all ${reminders.length} reminders from this device? This cannot be undone.`)) return;
    persist([], "All reminders deleted from this device.");
    resetForm();
  }
  const when = (r: Reminder) => {
    const d = daysUntil(r.dueDate, today);
    if (d < 0) return `${Math.abs(d)} day${Math.abs(d) === 1 ? "" : "s"} overdue`;
    if (d === 0) return "due today";
    return `in ${d} day${d === 1 ? "" : "s"}`;
  };

  return (
    <section className="panel" aria-labelledby="reminders-heading">
      <h2 id="reminders-heading">Reminders (this browser only)</h2>
      <p className="notice" role="note">{REMINDERS_NOTICE}</p>
      <p aria-live="polite">{status}</p>
      {error ? <p role="alert">{error}</p> : null}

      <h3>{editingId ? "Edit reminder" : "Add reminder"}</h3>
      <label>Label<input value={label} maxLength={80} onChange={(e) => setLabel(e.target.value)} placeholder="e.g. Rent" /></label>
      <label>Amount (optional, plain number)<input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Leave blank if not needed" /></label>
      <label>Due date<input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} /></label>
      <label>Repeat
        <select value={repeat} onChange={(e) => setRepeat(e.target.value as ReminderRepeat)}>
          <option value="none">One-off</option>
          <option value="monthly">Monthly</option>
          <option value="yearly">Yearly</option>
        </select>
      </label>
      <label>Note (optional)<input value={note} maxLength={280} onChange={(e) => setNote(e.target.value)} /></label>
      <button type="button" className="goldbtn" onClick={submit}>{editingId ? "Save changes" : "Add reminder"}</button>
      {editingId ? <button type="button" className="outline" onClick={resetForm}>Cancel editing</button> : null}

      <div className="toolbar">
        <h3>Your reminders</h3>
        <button type="button" className="outline" onClick={clearAll} disabled={!reminders.length}>Clear all reminders</button>
      </div>
      {!loaded ? <p className="muted">Loading reminders stored on this device…</p>
        : sorted.length ? (
          <ul className="checklist">
            {sorted.map((r) => (
              <li key={r.id}>
                <strong>{r.label}</strong> <span className="status-pill">{STATUS_LABEL[reminderStatus(r, today)]}</span><br />
                Due {r.dueDate} ({when(r)}) · {REPEAT_LABEL[r.repeat]}
                {r.amount !== undefined ? <> · {fmt(r.amount)}</> : null}
                {r.note ? <><br />{r.note}</> : null}{" "}
                <button type="button" className="outline" onClick={() => markDone(r)}>Mark done</button>{" "}
                <button type="button" className="outline" onClick={() => edit(r)}>Edit</button>{" "}
                <button type="button" className="outline" onClick={() => remove(r)}>Delete</button>
              </li>
            ))}
          </ul>
        ) : <p className="empty-state">No reminders on this device yet. Nothing will notify you about them — they only appear here.</p>}
      <p className="muted">{reminders.length} of {MAX_REMINDERS} reminders stored on this device.</p>
    </section>
  );
}
