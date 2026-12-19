// Launch gates: a product x country may open only when every gate passes.
// Fail-closed by construction — the shipped state has no gate satisfied,
// so nothing can launch. Gates are data, evaluated server-side; changing
// a gate requires evidence, not a copy edit.
// @ts-expect-error -- .ts extension required for direct node:test imports
import { CATALOGUE, CATEGORY_LABELS, type CatalogueProduct } from "./platform.ts";

export const LAUNCH_GATES = [
  ["partner-verified", "Authorised partner verified on the regulator's register"],
  ["partner-agreement", "Signed partner agreement (custody, execution, settlement, exit)"],
  ["disclosure-cleared", "Product disclosure cleared (provider, fees, risks, documents)"],
  ["country-rule-enabled", "Country eligibility rule enabled for this product"],
  ["kyc-provider", "KYC/AML provider configured and tested"],
  ["payment-rail", "Funding/withdrawal rail with the partner tested end-to-end"],
  ["complaints-channel", "Verified complaints channel and SLAs live"],
  ["reconciliation", "Daily reconciliation with the partner proven in sandbox"],
  ["legal-signoff", "Legal/licensing sign-off for this product and country"],
  ["owner-approval", "Explicit owner approval to open this product x country"],
] as const;
export type LaunchGateId = (typeof LAUNCH_GATES)[number][0];

export type LaunchGateState = {
  productId: string; country: string;
  gates: Partial<Record<LaunchGateId, boolean>>;
};

export function newLaunchGateState(productId: string, country = "NG"): LaunchGateState {
  return { productId, country, gates: {} };
}

// Shipped state: every product, Nigeria first, no gate satisfied.
export const LAUNCH_GATE_STATES: LaunchGateState[] = CATALOGUE.map((p) => newLaunchGateState(p.id));

export type LaunchEvaluation = {
  productId: string; country: string; canLaunch: boolean;
  passed: LaunchGateId[]; blockers: string[];
};

export function evaluateLaunch(state: LaunchGateState): LaunchEvaluation {
  const passed: LaunchGateId[] = []; const blockers: string[] = [];
  if (!/^[A-Z]{2}$/.test(state.country)) blockers.push("A valid 2-letter country code is required.");
  if (!CATALOGUE.some((p) => p.id === state.productId)) blockers.push("Unknown product.");
  for (const [id, label] of LAUNCH_GATES) {
    if (state.gates[id] === true) passed.push(id);
    else blockers.push(label);
  }
  return { productId: state.productId, country: state.country,
    canLaunch: blockers.length === 0, passed, blockers };
}

export function launchSummary(states: LaunchGateState[] = LAUNCH_GATE_STATES) {
  const evaluations = states.map(evaluateLaunch);
  return {
    evaluations,
    openCount: evaluations.filter((e) => e.canLaunch).length,
    notice: "No product is open. A category opens in a country only when every launch gate passes — verified partner, cleared disclosure, tested money rails, legal sign-off and explicit owner approval. Monarchis never holds customer funds.",
  };
}

export function productLabel(product: CatalogueProduct): string {
  return CATEGORY_LABELS[product.category];
}
