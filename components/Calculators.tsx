"use client";
import { useState } from "react";
import {
  CALCULATOR_DISCLAIMER,
  convertCurrency,
  feeCost,
  paymentAffordability,
  planEmergencyFund,
  planRepayment,
  savingsChallenge,
  splitBudget,
  type Affordability,
  type BudgetSplit,
  type CurrencyConversion,
  type EmergencyFundPlan,
  type FeeCost,
  type RepaymentPlan,
  type SavingsChallenge,
} from "@/lib/calculators";

const fmt = (n: number) => n.toLocaleString("en-GB", { maximumFractionDigits: 2 });

function Field({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <label>
      {label}
      <input
        inputMode="decimal"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}

function EmergencyFund() {
  const [essentials, setEssentials] = useState("");
  const [cover, setCover] = useState("3");
  const [aside, setAside] = useState("0");
  const [over, setOver] = useState("12");
  const [error, setError] = useState("");
  const [result, setResult] = useState<EmergencyFundPlan | null>(null);
  function run() {
    setError("");
    try {
      setResult(
        planEmergencyFund({
          monthlyEssentials: Number(essentials),
          monthsCover: Number(cover),
          alreadySetAside: Number(aside),
          saveOverMonths: Number(over),
        }),
      );
    } catch (e) {
      setResult(null);
      setError(e instanceof Error ? e.message : "Check the numbers.");
    }
  }
  return (
    <section className="panel" aria-labelledby="emergency-heading">
      <h2 id="emergency-heading">Emergency fund target</h2>
      <p>
        Multiply your essential monthly spending by the months of cover you
        choose. How many months you need is your decision — this only does
        the arithmetic.
      </p>
      <Field label="Essential spending per month" value={essentials} onChange={setEssentials} placeholder="e.g. 150000" />
      <Field label="Months of cover you want (1–24)" value={cover} onChange={setCover} />
      <Field label="Already set aside" value={aside} onChange={setAside} />
      <Field label="Save the rest over how many months?" value={over} onChange={setOver} />
      {error ? <p role="alert">{error}</p> : null}
      <button type="button" className="goldbtn" onClick={run}>Calculate</button>
      {result ? (
        <div className="calc-result" aria-live="polite">
          <h3>{result.alreadyCovered ? "Target already covered" : "Your target"}</h3>
          <ul>
            <li>Target amount: {fmt(result.target)}</li>
            <li>Still to set aside: {fmt(result.remaining)}</li>
            <li>Monthly amount to reach it in time: {fmt(result.monthlyNeeded)}</li>
            <li>What you have now covers about {fmt(result.currentCoverMonths)} month(s) of essentials.</li>
          </ul>
        </div>
      ) : null}
    </section>
  );
}

function BudgetSplitTool() {
  const [income, setIncome] = useState("");
  const [needs, setNeeds] = useState("50");
  const [wants, setWants] = useState("30");
  const [savings, setSavings] = useState("20");
  const [error, setError] = useState("");
  const [result, setResult] = useState<BudgetSplit | null>(null);
  function run() {
    setError("");
    try {
      setResult(
        splitBudget({
          monthlyIncome: Number(income),
          needsPercent: Number(needs),
          wantsPercent: Number(wants),
          savingsPercent: Number(savings),
        }),
      );
    } catch (e) {
      setResult(null);
      setError(e instanceof Error ? e.message : "Check the numbers.");
    }
  }
  return (
    <section className="panel" aria-labelledby="budget-heading">
      <h2 id="budget-heading">Budget split</h2>
      <p>
        Split monthly income by percentages you choose — the starting
        50/30/20 is just an editable example, not a recommendation. The
        percentages must add up to 100%.
      </p>
      <Field label="Monthly income" value={income} onChange={setIncome} placeholder="e.g. 300000" />
      <Field label="Needs percent" value={needs} onChange={setNeeds} />
      <Field label="Wants percent" value={wants} onChange={setWants} />
      <Field label="Savings percent" value={savings} onChange={setSavings} />
      {error ? <p role="alert">{error}</p> : null}
      <button type="button" className="goldbtn" onClick={run}>Calculate</button>
      {result ? (
        <div className="calc-result" aria-live="polite">
          <h3>Monthly amounts</h3>
          <ul>
            <li>Needs: {fmt(result.needs)}</li>
            <li>Wants: {fmt(result.wants)}</li>
            <li>Savings: {fmt(result.savings)}</li>
          </ul>
        </div>
      ) : null}
    </section>
  );
}

function Repayment() {
  const [balance, setBalance] = useState("");
  const [payment, setPayment] = useState("");
  const [extra, setExtra] = useState("0");
  const [error, setError] = useState("");
  const [result, setResult] = useState<RepaymentPlan | null>(null);
  function run() {
    setError("");
    try {
      setResult(
        planRepayment({
          balance: Number(balance),
          monthlyPayment: Number(payment),
          extraMonthly: Number(extra),
        }),
      );
    } catch (e) {
      setResult(null);
      setError(e instanceof Error ? e.message : "Check the numbers.");
    }
  }
  return (
    <section className="panel" aria-labelledby="repayment-heading">
      <h2 id="repayment-heading">Repayment timeline</h2>
      <p>
        How long a balance takes to clear at a fixed monthly payment,
        assuming <strong>no interest, fees or charges</strong>. Real lender
        terms will differ — always check your agreement for the true cost.
      </p>
      <Field label="Balance owed" value={balance} onChange={setBalance} placeholder="e.g. 500000" />
      <Field label="Monthly payment" value={payment} onChange={setPayment} placeholder="e.g. 25000" />
      <Field label="Extra monthly payment (optional)" value={extra} onChange={setExtra} />
      {error ? <p role="alert">{error}</p> : null}
      <button type="button" className="goldbtn" onClick={run}>Calculate</button>
      {result ? (
        <div className="calc-result" aria-live="polite">
          <h3>{result.months} month(s) to clear, before interest and fees</h3>
          <ul>
            <li>Total monthly payment: {fmt(result.totalMonthly)}</li>
            <li>Final payment: {fmt(result.finalPayment)}</li>
          </ul>
          {result.veryLongTerm ? (
            <p role="alert">
              That is over 50 years at this pace, before interest. Consider
              speaking to the lender or a qualified adviser about your options.
            </p>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}


function CurrencyTool() {
  const [value, setValue] = useState("");
  const [rate, setRate] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState<CurrencyConversion | null>(null);
  function run() {
    setError("");
    try { setResult(convertCurrency({ amount: Number(value), rate: Number(rate) })); }
    catch (e) { setResult(null); setError(e instanceof Error ? e.message : "Check the numbers."); }
  }
  return (
    <section className="panel" aria-labelledby="currency-heading">
      <h2 id="currency-heading">Currency conversion (your rate)</h2>
      <p>Monarchis provides <strong>no live exchange rate</strong>. Enter a rate you were quoted elsewhere and this multiplies it out — the result is only as reliable as that quote.</p>
      <Field label="Amount to convert" value={value} onChange={setValue} placeholder="e.g. 100" />
      <Field label="Exchange rate you were quoted" value={rate} onChange={setRate} placeholder="e.g. 1550" />
      {error ? <p role="alert">{error}</p> : null}
      <button type="button" className="goldbtn" onClick={run}>Calculate</button>
      {result ? <div className="calc-result" aria-live="polite"><h3>Converted amount: {fmt(result.converted)}</h3><ul><li>Inverse rate: {fmt(result.inverseRate)}</li><li>Fees and provider margins are not included.</li></ul></div> : null}
    </section>
  );
}

function FeeTool() {
  const [value, setValue] = useState("");
  const [percent, setPercent] = useState("");
  const [fixed, setFixed] = useState("0");
  const [error, setError] = useState("");
  const [result, setResult] = useState<FeeCost | null>(null);
  function run() {
    setError("");
    try { setResult(feeCost({ amount: Number(value), percentFee: Number(percent), fixedFee: Number(fixed) })); }
    catch (e) { setResult(null); setError(e instanceof Error ? e.message : "Check the numbers."); }
  }
  return (
    <section className="panel" aria-labelledby="fee-heading">
      <h2 id="fee-heading">Fee cost checker</h2>
      <p>See the true cost of a percentage fee plus a fixed fee before you agree to any charge — whoever is charging it.</p>
      <Field label="Amount" value={value} onChange={setValue} placeholder="e.g. 50000" />
      <Field label="Percentage fee (%)" value={percent} onChange={setPercent} placeholder="e.g. 1.5" />
      <Field label="Fixed fee" value={fixed} onChange={setFixed} />
      {error ? <p role="alert">{error}</p> : null}
      <button type="button" className="goldbtn" onClick={run}>Calculate</button>
      {result ? <div className="calc-result" aria-live="polite"><h3>Total cost: {fmt(result.totalCost)}</h3><ul><li>Percentage fee: {fmt(result.percentFee)}</li><li>Total fees: {fmt(result.totalFee)} ({fmt(result.feeSharePercent)}% of the amount)</li></ul></div> : null}
    </section>
  );
}

function AffordabilityTool() {
  const [income, setIncome] = useState("");
  const [payment, setPayment] = useState("");
  const [other, setOther] = useState("0");
  const [error, setError] = useState("");
  const [result, setResult] = useState<Affordability | null>(null);
  function run() {
    setError("");
    try { setResult(paymentAffordability({ monthlyIncome: Number(income), monthlyPayment: Number(payment), otherMonthlyCommitments: Number(other) })); }
    catch (e) { setResult(null); setError(e instanceof Error ? e.message : "Check the numbers."); }
  }
  return (
    <section className="panel" aria-labelledby="affordability-heading">
      <h2 id="affordability-heading">Payment share of income</h2>
      <p>A simple ratio check, <strong>not</strong> a lending decision or credit assessment. It shows what share of monthly income one payment would take.</p>
      <Field label="Monthly income" value={income} onChange={setIncome} placeholder="e.g. 300000" />
      <Field label="Monthly payment" value={payment} onChange={setPayment} placeholder="e.g. 60000" />
      <Field label="Other monthly commitments" value={other} onChange={setOther} />
      {error ? <p role="alert">{error}</p> : null}
      <button type="button" className="goldbtn" onClick={run}>Calculate</button>
      {result ? <div className="calc-result" aria-live="polite"><h3>Payment is {fmt(result.paymentSharePercent)}% of income</h3><ul><li>Income left after payment and commitments: {fmt(result.remainingIncome)}</li></ul>{result.overHalfOfIncome ? <p role="alert">That single payment takes over half of monthly income, before essentials. Pause and reconsider, or seek qualified advice.</p> : null}</div> : null}
    </section>
  );
}

function ChallengeTool() {
  const [start, setStart] = useState("");
  const [increase, setIncrease] = useState("");
  const [weeks, setWeeks] = useState("52");
  const [error, setError] = useState("");
  const [result, setResult] = useState<SavingsChallenge | null>(null);
  function run() {
    setError("");
    try { setResult(savingsChallenge({ startAmount: Number(start), weeklyIncrease: Number(increase), weeks: Number(weeks) })); }
    catch (e) { setResult(null); setError(e instanceof Error ? e.message : "Check the numbers."); }
  }
  return (
    <section className="panel" aria-labelledby="challenge-heading">
      <h2 id="challenge-heading">Weekly savings challenge</h2>
      <p>Start small and add a fixed increase each week. Contributions only — no interest or return is assumed, and nothing is saved with Monarchis.</p>
      <Field label="Week 1 amount" value={start} onChange={setStart} placeholder="e.g. 1000" />
      <Field label="Weekly increase" value={increase} onChange={setIncrease} placeholder="e.g. 500" />
      <Field label="Number of weeks (1–260)" value={weeks} onChange={setWeeks} />
      {error ? <p role="alert">{error}</p> : null}
      <button type="button" className="goldbtn" onClick={run}>Calculate</button>
      {result ? <div className="calc-result" aria-live="polite"><h3>Total set aside: {fmt(result.totalSaved)}</h3><ul><li>Final week amount: {fmt(result.finalWeekAmount)}</li><li>Average per week: {fmt(result.averageWeekly)}</li></ul></div> : null}
    </section>
  );
}

export default function Calculators() {
  return (
    <>
      <p className="notice">{CALCULATOR_DISCLAIMER}</p>
      <div className="calc-grid">
        <EmergencyFund />
        <BudgetSplitTool />
        <Repayment />
        <CurrencyTool />
        <FeeTool />
        <AffordabilityTool />
        <ChallengeTool />
      </div>
    </>
  );
}
