// Local-only investment simulation. Pure functions, no backend, no money.
// A simulation record is an educational illustration stored in the
// browser only; it is not a holding, order, or promise of any return.
export type SimulationInput = {
  productId: string;
  productName: string;
  amount: number;
  currency: string;
  minAmount: number;
  maxAmount: number;
  feePercent: number;
  durationMonths: number;
};
export type SimulationRecord = SimulationInput & {
  id: string;
  feeAmount: number;
  status: "simulated";
  createdAt: string;
  disclaimer: string;
};
export const SIMULATION_DISCLAIMER =
  "Simulation only — no money was invested, held or moved, and no return is promised or implied.";
export function validateSimulation(input: SimulationInput): string | null {
  if (!input.productId || !input.productName) return "Choose a product.";
  if (!Number.isFinite(input.amount) || input.amount <= 0) return "Enter an amount above zero.";
  if (input.amount < input.minAmount) return `Below the product minimum of ${input.minAmount} ${input.currency}.`;
  if (input.amount > input.maxAmount) return `Above the product maximum of ${input.maxAmount} ${input.currency}.`;
  if (!(input.feePercent >= 0 && input.feePercent <= 100)) return "Invalid fee.";
  if (!(input.durationMonths > 0)) return "Invalid term.";
  return null;
}
export function createSimulation(input: SimulationInput, now = new Date()): SimulationRecord {
  const error = validateSimulation(input);
  if (error) throw new Error(error);
  return {
    ...input,
    id: `sim-${now.getTime()}`,
    feeAmount: Math.round(input.amount * input.feePercent) / 100,
    status: "simulated",
    createdAt: now.toISOString(),
    disclaimer: SIMULATION_DISCLAIMER,
  };
}
