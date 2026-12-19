// Browser-local scam red-flag checklist. This is general safety
// information only: it cannot prove that a message, caller or offer is
// safe or fraudulent, and ticking nothing is not a guarantee of safety.
// Nothing selected here is stored or sent anywhere.

export const SAFETY_DISCLAIMER =
  "This checklist is general safety information only. It cannot prove that a message, caller or offer is safe or a scam, and ticking no boxes is not a guarantee of safety. Your selections stay in your browser — they are not stored or sent anywhere. Never enter a password, PIN, one-time code or account number into this page; it does not ask for them.";

export interface RedFlag {
  id: string;
  label: string;
  detail: string;
  critical: boolean;
}

export const RED_FLAGS: RedFlag[] = [
  {
    id: "asks-secret-code",
    label: "They ask for a password, PIN or one-time code",
    detail: "A real bank or provider does not need your secret code to help you. Anyone asking for it is trying to get into your account.",
    critical: true,
  },
  {
    id: "remote-access",
    label: "They ask you to install an app or share your screen",
    detail: "Remote-access and screen-sharing requests let a stranger watch or control your device, including banking apps.",
    critical: true,
  },
  {
    id: "pay-to-unlock",
    label: "You must pay first to unlock money, a prize or an account",
    detail: "Upfront payment to a personal account, by crypto or gift cards, to release funds is a classic fraud pattern.",
    critical: true,
  },
  {
    id: "guaranteed-returns",
    label: "Guaranteed high returns with no risk",
    detail: "No legitimate investment can guarantee high returns. Promises of certain profit, especially with pressure to act fast, are a warning sign.",
    critical: true,
  },
  {
    id: "threats",
    label: "Threats of arrest, account closure or legal action right now",
    detail: "Fear and deadlines are used to stop you thinking or checking with anyone else.",
    critical: true,
  },
  {
    id: "urgency-secrecy",
    label: "Extreme urgency or secrecy — “do not tell anyone”",
    detail: "Being rushed, or told not to check with your bank or family, is itself a red flag.",
    critical: false,
  },
  {
    id: "unsolicited-contact",
    label: "Unsolicited call, message or social-media contact about money",
    detail: "Contact you did not ask for, claiming to be a bank, provider, official or investment expert, needs independent verification.",
    critical: false,
  },
  {
    id: "suspicious-link",
    label: "A link or sender address that does not match the real organisation",
    detail: "Look-alike domains, shortened links and slightly wrong email addresses are used to steal sign-in details.",
    critical: false,
  },
  {
    id: "id-documents-chat",
    label: "They want ID documents sent by chat or ordinary email",
    detail: "Identity documents can be reused for fraud. Only provide them through a verified official process you started yourself.",
    critical: false,
  },
  {
    id: "too-good",
    label: "The offer sounds too good to be true",
    detail: "Unexpected winnings, refunds, jobs or deals that require little effort and promise a lot usually are too good to be true.",
    critical: false,
  },
];

export type RiskLevel = "none-ticked" | "pause" | "high" | "very-high";

export interface ScamRiskAssessment {
  selectedCount: number;
  criticalCount: number;
  level: RiskLevel;
  heading: string;
  summary: string;
  actions: string[];
}

const STOP_ACTIONS = [
  "Stop the conversation. Do not click links, pay anything, or share codes, passwords or documents.",
  "Contact the organisation yourself using the number on your card, statement or its official app/website — never a number or link the caller or message gave you.",
  "If you already shared a code or password, or sent money, contact your bank or provider immediately through that official channel and tell them exactly what happened.",
  "Keep screenshots and messages as evidence, but do not reply to argue or negotiate.",
];

export function assessScamRisk(selectedIds: Iterable<string>): ScamRiskAssessment {
  const known = new Map(RED_FLAGS.map((flag) => [flag.id, flag]));
  const selected = [...new Set(selectedIds)].filter((id) => known.has(id));
  const criticalCount = selected.filter((id) => known.get(id)?.critical).length;
  const selectedCount = selected.length;

  if (selectedCount === 0) {
    return {
      selectedCount,
      criticalCount,
      level: "none-ticked",
      heading: "No red flags ticked — that is not a guarantee",
      summary:
        "Nothing on this checklist matched, but that does not prove the contact or offer is safe. Still verify independently before paying, signing in through a link, or sharing personal details.",
      actions: [
        "Verify the organisation through its official app, website or the number on your card — not through links or numbers in the message.",
        "Never share a password, PIN or one-time code with anyone, including someone claiming to be from your bank.",
        "Take your time. A legitimate organisation will let you check first.",
      ],
    };
  }

  if (criticalCount >= 2 || selectedCount >= 4) {
    return {
      selectedCount,
      criticalCount,
      level: "very-high",
      heading: "Very high risk — stop now",
      summary: `${selectedCount} red flag(s) ticked, including ${criticalCount} critical one(s). Treat this as a likely scam until an official channel you contacted yourself proves otherwise.`,
      actions: STOP_ACTIONS,
    };
  }

  if (criticalCount >= 1 || selectedCount >= 2) {
    return {
      selectedCount,
      criticalCount,
      level: "high",
      heading: "High risk — stop and verify independently",
      summary: `${selectedCount} red flag(s) ticked${criticalCount ? `, including ${criticalCount} critical one(s)` : ""}. Do not continue until you have checked through an official channel you found yourself.`,
      actions: STOP_ACTIONS,
    };
  }

  return {
    selectedCount,
    criticalCount,
    level: "pause",
    heading: "Pause and verify before you do anything",
    summary:
      "One warning sign is enough to slow down. Verify through an official channel you found yourself before paying, clicking or sharing anything.",
    actions: [
      "Do not use links or phone numbers from the message or caller.",
      "Contact the organisation through its official app, website or the number on your card.",
      "Never share a password, PIN or one-time code.",
    ],
  };
}
