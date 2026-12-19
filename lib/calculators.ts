// Public planning calculators. Browser-local arithmetic only: no interest,
// return, product, account or advice is assumed, promised or created, and
// nothing entered here is sent to a server or stored.
export const CALCULATOR_DISCLAIMER =
  "Planning arithmetic only, worked out in this browser and not stored or sent anywhere. " +
  "It is not financial, investment, tax or legal advice, assumes no interest or investment return, " +
  "and does not create an account, deposit, loan or investment with Monarchis.";

const MAX_AMOUNT = 1e12;

function amount(name: string, value: number, { positive = false } = {}): number {
  if (!Number.isFinite(value) || value < 0 || value > MAX_AMOUNT || (positive && value <= 0)) {
    throw new Error(`${name} must be ${positive ? "above 0" : "0 or more"}.`);
  }
  return value;
}

function wholeMonths(name: string, value: number, max: number): number {
  if (!Number.isInteger(value) || value < 1 || value > max) {
    throw new Error(`${name} must be a whole number from 1 to ${max}.`);
  }
  return value;
}

export type EmergencyFundPlan = {
  target: number;
  remaining: number;
  monthlyNeeded: number;
  currentCoverMonths: number;
  alreadyCovered: boolean;
};

/** Target = monthly essentials × months of cover chosen by the user. */
export function planEmergencyFund(input: {
  monthlyEssentials: number;
  monthsCover: number;
  alreadySetAside: number;
  saveOverMonths: number;
}): EmergencyFundPlan {
  const monthlyEssentials = amount("Monthly essentials", input.monthlyEssentials, { positive: true });
  const monthsCover = wholeMonths("Months of cover", input.monthsCover, 24);
  const alreadySetAside = amount("Already set aside", input.alreadySetAside);
  const saveOverMonths = wholeMonths("Save over months", input.saveOverMonths, 600);
  const target = monthlyEssentials * monthsCover;
  const remaining = Math.max(0, target - alreadySetAside);
  return {
    target,
    remaining,
    monthlyNeeded: remaining / saveOverMonths,
    currentCoverMonths: alreadySetAside / monthlyEssentials,
    alreadyCovered: remaining === 0,
  };
}

export type BudgetSplit = {
  needs: number;
  wants: number;
  savings: number;
  totalPercent: number;
};

/** Splits income by percentages the user chooses; they must total 100%. */
export function splitBudget(input: {
  monthlyIncome: number;
  needsPercent: number;
  wantsPercent: number;
  savingsPercent: number;
}): BudgetSplit {
  const monthlyIncome = amount("Monthly income", input.monthlyIncome, { positive: true });
  const parts = [
    ["Needs percent", input.needsPercent],
    ["Wants percent", input.wantsPercent],
    ["Savings percent", input.savingsPercent],
  ] as const;
  for (const [name, value] of parts) {
    if (!Number.isFinite(value) || value < 0 || value > 100) {
      throw new Error(`${name} must be from 0 to 100.`);
    }
  }
  const totalPercent = input.needsPercent + input.wantsPercent + input.savingsPercent;
  if (Math.abs(totalPercent - 100) > 0.01) {
    throw new Error(`Percentages must add up to 100% (they currently add up to ${totalPercent}%).`);
  }
  const share = (percent: number) => (monthlyIncome * percent) / 100;
  return {
    needs: share(input.needsPercent),
    wants: share(input.wantsPercent),
    savings: share(input.savingsPercent),
    totalPercent,
  };
}

export type RepaymentPlan = {
  months: number;
  finalPayment: number;
  totalMonthly: number;
  /** True when repayment would take over 50 years at this pace. */
  veryLongTerm: boolean;
};

/**
 * Months to clear a balance at a fixed monthly payment, assuming no
 * interest, fees or charges. Real lender terms will differ; the page copy
 * says so and tells users to check their agreement.
 */
export function planRepayment(input: {
  balance: number;
  monthlyPayment: number;
  extraMonthly: number;
}): RepaymentPlan {
  const balance = amount("Balance", input.balance, { positive: true });
  const monthlyPayment = amount("Monthly payment", input.monthlyPayment, { positive: true });
  const extraMonthly = amount("Extra monthly payment", input.extraMonthly);
  const totalMonthly = monthlyPayment + extraMonthly;
  const months = Math.ceil(balance / totalMonthly);
  const finalPayment = balance - totalMonthly * (months - 1);
  return { months, finalPayment, totalMonthly, veryLongTerm: months > 600 };
}

export type CurrencyConversion = { converted: number; inverseRate: number };

/**
 * Converts at a rate the user types in. Monarchis provides no live or
 * indicative exchange rate, so the result is only as good as that input.
 */
export function convertCurrency(input: { amount: number; rate: number }): CurrencyConversion {
  const value = amount("Amount", input.amount, { positive: true });
  if (!Number.isFinite(input.rate) || input.rate <= 0 || input.rate > 1e9) {
    throw new Error("Exchange rate must be above 0 — enter the rate you were quoted.");
  }
  return { converted: value * input.rate, inverseRate: 1 / input.rate };
}

export type FeeCost = { percentFee: number; totalFee: number; totalCost: number; feeSharePercent: number };

/** Total cost of a charge made of a percentage fee plus a fixed fee. */
export function feeCost(input: { amount: number; percentFee: number; fixedFee: number }): FeeCost {
  const value = amount("Amount", input.amount, { positive: true });
  if (!Number.isFinite(input.percentFee) || input.percentFee < 0 || input.percentFee > 100) {
    throw new Error("Percentage fee must be from 0 to 100.");
  }
  const fixed = amount("Fixed fee", input.fixedFee);
  const percentFee = (value * input.percentFee) / 100;
  const totalFee = percentFee + fixed;
  return {
    percentFee,
    totalFee,
    totalCost: value + totalFee,
    feeSharePercent: (totalFee / value) * 100,
  };
}

export type Affordability = {
  paymentSharePercent: number;
  remainingIncome: number;
  /** True when the payment alone takes over half of monthly income. */
  overHalfOfIncome: boolean;
};

/**
 * Simple ratio check only: what share of monthly income a payment takes.
 * This is not a lending decision, credit assessment or advice.
 */
export function paymentAffordability(input: {
  monthlyIncome: number;
  monthlyPayment: number;
  otherMonthlyCommitments: number;
}): Affordability {
  const income = amount("Monthly income", input.monthlyIncome, { positive: true });
  const payment = amount("Monthly payment", input.monthlyPayment, { positive: true });
  const other = amount("Other monthly commitments", input.otherMonthlyCommitments);
  return {
    paymentSharePercent: (payment / income) * 100,
    remainingIncome: income - payment - other,
    overHalfOfIncome: payment > income / 2,
  };
}

export type SavingsChallenge = { totalSaved: number; finalWeekAmount: number; averageWeekly: number };

/**
 * Week-by-week savings challenge: start amount in week 1, increasing by a
 * fixed step each week. Contributions only — no interest or return.
 */
export function savingsChallenge(input: {
  startAmount: number;
  weeklyIncrease: number;
  weeks: number;
}): SavingsChallenge {
  const start = amount("Starting weekly amount", input.startAmount, { positive: true });
  const increase = amount("Weekly increase", input.weeklyIncrease);
  const weeks = wholeMonths("Weeks", input.weeks, 260);
  const totalSaved = weeks * start + (increase * weeks * (weeks - 1)) / 2;
  return {
    totalSaved,
    finalWeekAmount: start + increase * (weeks - 1),
    averageWeekly: totalSaved / weeks,
  };
}
