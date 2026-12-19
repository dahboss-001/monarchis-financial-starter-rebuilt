"use client";
import { useState, useSyncExternalStore } from "react";
import type { ProductRecord } from "@/lib/monarchis-data";
import { createSimulation, SIMULATION_DISCLAIMER, type SimulationRecord } from "@/lib/simulation";
const KEY = "monarchis-simulations";
export default function SimulationPanel({ products }: { products: ProductRecord[] }) {
  const [productId, setProductId] = useState(products[0]?.id ?? "");
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const stored = useSyncExternalStore(
    (onChange) => { window.addEventListener("storage", onChange); return () => window.removeEventListener("storage", onChange); },
    () => localStorage.getItem(KEY) ?? "[]",
    () => "[]",
  );
  let records: SimulationRecord[] = [];
  try { records = JSON.parse(stored); } catch { records = []; }
  const [, setTick] = useState(0);
  const setRecords = (next: SimulationRecord[]) => {
    if (next.length) localStorage.setItem(KEY, JSON.stringify(next)); else localStorage.removeItem(KEY);
    setTick((t) => t + 1);
  };
  const product = products.find((p) => p.id === productId);
  function run() {
    setError("");
    if (!product) { setError("No active product is configured to simulate."); return; }
    try {
      const record = createSimulation({
        productId: product.id, productName: product.name,
        amount: Number(amount), currency: product.currency,
        minAmount: product.minAmount, maxAmount: product.maxAmount,
        feePercent: product.feePercent, durationMonths: product.durationMonths,
      });
setRecords([record, ...records]);
    } catch (e) { setError(e instanceof Error ? e.message : "Simulation failed."); }
  }
  function clear() { setRecords([]); }
  if (!products.length) return <p className="empty-state">Simulation unavailable: no active investment products are configured.</p>;
  return (
    <section className="panel" aria-labelledby="sim-heading">
      <h2 id="sim-heading">Simulated investment lifecycle (local only)</h2>
      <p className="notice">{SIMULATION_DISCLAIMER} Records stay in this browser and can be deleted below.</p>
      <label>Product
        <select value={productId} onChange={(e) => setProductId(e.target.value)}>
          {products.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.riskBand})</option>)}
        </select>
      </label>
      {product ? <p>Range {product.minAmount}–{product.maxAmount} {product.currency} · fee {product.feePercent}% · term {product.durationMonths} months. Capital would be at risk in a real product; this simulation shows no performance.</p> : null}
      <label>Simulated amount ({product?.currency})
        <input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="e.g. 1000" />
      </label>
      {error ? <p role="alert">{error}</p> : null}
      <button type="button" className="goldbtn" onClick={run}>Run simulation</button>
      {records.length ? <>
        <h3>Your simulations (this browser only)</h3>
        <ul>{records.map((r) => <li key={r.id}><strong>{r.productName}</strong> — {r.amount} {r.currency}, illustrative fee {r.feeAmount} {r.currency}, {r.durationMonths} months, status: simulated, {new Date(r.createdAt).toLocaleString("en-GB")}. {r.disclaimer}</li>)}</ul>
        <button type="button" className="outline" onClick={clear}>Delete simulations</button>
      </> : <p className="empty-state">No simulations yet.</p>}
    </section>
  );
}
