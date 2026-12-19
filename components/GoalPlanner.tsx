"use client";
import { useState, useSyncExternalStore } from "react";
import { planGoal, GOAL_DISCLAIMER, type GoalPlan } from "@/lib/goal-planner";
const KEY = "monarchis-goal-plan";
export default function GoalPlanner() {
  const [target, setTarget] = useState(""); const [saved, setSaved] = useState("0");
  const [monthly, setMonthly] = useState(""); const [months, setMonths] = useState("12");
  const [error, setError] = useState(""); const [result, setResult] = useState<GoalPlan | null>(null);
  const stored = useSyncExternalStore((cb) => { window.addEventListener("storage", cb); return () => window.removeEventListener("storage", cb); }, () => localStorage.getItem(KEY) ?? "", () => "");
  const [, setTick] = useState(0);
  function run() { setError(""); try { const p = planGoal({ target: Number(target), alreadySaved: Number(saved), monthly: Number(monthly), months: Number(months) }); setResult(p); localStorage.setItem(KEY, JSON.stringify(p)); setTick(t => t + 1); } catch (e) { setResult(null); setError(e instanceof Error ? e.message : "Check the numbers."); } }
  function clear() { localStorage.removeItem(KEY); setResult(null); setTick(t => t + 1); }
  const fmt = (n: number) => n.toLocaleString("en-GB", { maximumFractionDigits: 2 });
  return <section className="panel" aria-labelledby="goal-heading"><h2 id="goal-heading">Savings goal planner (this browser only)</h2>
    <p className="notice">{GOAL_DISCLAIMER}</p>
    <label>Goal amount<input inputMode="decimal" value={target} onChange={e => setTarget(e.target.value)} placeholder="e.g. 500000" /></label>
    <label>Already saved<input inputMode="decimal" value={saved} onChange={e => setSaved(e.target.value)} /></label>
    <label>Monthly contribution<input inputMode="decimal" value={monthly} onChange={e => setMonthly(e.target.value)} placeholder="e.g. 25000" /></label>
    <label>Months<input inputMode="numeric" value={months} onChange={e => setMonths(e.target.value)} /></label>
    {error ? <p role="alert">{error}</p> : null}
    <button type="button" className="goldbtn" onClick={run}>Calculate</button>
    {result ? <div aria-live="polite"><h3>{result.onTrack ? "On track on contributions alone" : "Shortfall on contributions alone"}</h3>
      <ul><li>Remaining to save: {fmt(result.remaining)}</li><li>Required monthly: {fmt(result.requiredMonthly)}</li>
      <li>Projected contributions after {result.months} months: {fmt(result.projectedContributions)}</li>
      <li>Shortfall: {fmt(result.shortfall)}</li></ul></div> : null}
    {stored ? <><p>A saved plan exists in this browser.</p><button type="button" className="outline" onClick={clear}>Delete saved plan</button></> : null}
  </section>;
}
