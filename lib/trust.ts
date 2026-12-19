// Trust-centre content. Deliberately static and honest: this describes the
// current demonstration/onboarding configuration. It is NOT live monitoring,
// carries no uptime claim, and performs no database or provider checks.
export type ServiceState = "demo" | "information-only" | "unavailable" | "not-configured";

export interface ServiceStatus {
  name: string;
  state: ServiceState;
  detail: string;
}

export const SERVICE_STATUSES: ServiceStatus[] = [
  {
    name: "Public website and onboarding information",
    state: "demo",
    detail: "Available for demonstration and onboarding review. This is not a live banking service.",
  },
  {
    name: "Client portal records",
    state: "demo",
    detail: "Signed-in clients can review their own payment-request, verification and support records. Records are not a bank statement.",
  },
  {
    name: "Deposits, withdrawals and transfers",
    state: "unavailable",
    detail: "No money is held, moved or settled. Payment requests are captured for review only.",
  },
  {
    name: "Investments",
    state: "information-only",
    detail: "Product information and a browser-local simulation only. No live investment can be bought and no return is promised.",
  },
  {
    name: "Payment gateway, KYC document storage and notifications",
    state: "not-configured",
    detail: "No payment, document-storage, email or push-notification provider is configured yet. Activation needs owner approval, provider selection and legal review.",
  },
  {
    name: "Live monitoring and uptime reporting",
    state: "not-configured",
    detail: "No monitoring vendor is enabled, so this page makes no uptime or incident claim. It describes configuration, not real-time health.",
  },
];

export const STATE_LABELS: Record<ServiceState, string> = {
  demo: "Demonstration",
  "information-only": "Information only",
  unavailable: "Unavailable",
  "not-configured": "Not configured",
};

/** localStorage keys this app itself writes on the visitor's device. */
export const DEVICE_DATA_KEYS = [
  "monarchis-notifications",
  "monarchis-simulations",
  "monarchis-read-notifications",
  "monarchis-goal-plan",
  "monarchis-preferences",
  "monarchis-budget-entries",
  "monarchis-reminders",
  "monarchis-invoice-draft",
  "monarchis-waitlist-entry",
] as const;

/** Only Monarchis' own known keys may be cleared — never arbitrary storage. */
export function clearableDeviceKeys(presentKeys: Iterable<string>): string[] {
  const allowed = new Set<string>(DEVICE_DATA_KEYS);
  return [...presentKeys].filter((key) => allowed.has(key));
}
