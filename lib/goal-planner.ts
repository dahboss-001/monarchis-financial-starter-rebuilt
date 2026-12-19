// Local-only savings-goal arithmetic. Contributions only: no interest,
// return, product or advice is assumed or promised.
export type GoalPlan = { target: number; alreadySaved: number; monthly: number; months: number; remaining: number; requiredMonthly: number; projectedContributions: number; shortfall: number; onTrack: boolean };
export function planGoal(input: { target: number; alreadySaved: number; monthly: number; months: number }): GoalPlan {
  const { target, alreadySaved, monthly, months } = input;
  for (const [k, v] of Object.entries(input)) if (!Number.isFinite(v) || v < 0) throw new Error(`${k} must be a non-negative number.`);
  if (target <= 0 || target > 1e12) throw new Error("Target must be above 0.");
  if (!Number.isInteger(months) || months < 1 || months > 600) throw new Error("Months must be a whole number from 1 to 600.");
  const remaining = Math.max(0, target - alreadySaved);
  const requiredMonthly = remaining / months;
  const projectedContributions = alreadySaved + monthly * months;
  const shortfall = Math.max(0, target - projectedContributions);
  return { target, alreadySaved, monthly, months, remaining, requiredMonthly, projectedContributions, shortfall, onTrack: shortfall === 0 };
}
export const GOAL_DISCLAIMER = "Planning arithmetic only, stored in this browser. It assumes no interest or investment return, is not financial advice, and does not create an account, deposit or investment.";
