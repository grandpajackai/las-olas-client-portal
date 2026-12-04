/**
 * The only price list in this demo.
 * Rates and brackets are Brandon's working figures (Dec 4, 2026).
 * A parallel marketing-site change must use these same rates.
 * Bracket edges and anything marked unconfirmed are listed in
 * NEEDS-LAS-OLAS-CONFIRMATION.md.
 *
 * Bracket edges: the lower bound is included and the upper bound belongs
 * to the next bracket, except 80 ft, which is included in the top bracket.
 * 60 ft and 80 ft therefore share one rate. Under 20 ft or over 80 ft is
 * a custom quote, with no invented rate.
 */

export const BASIC_PROGRAM_NAME = "Basic Management";
export const BRACKET_NOTE = "Brackets to confirm with Las Olas";
export const NEEDS_CONFIRMATION = "needs Las Olas confirmation";

export const BRACKET_REASON =
  "As a yacht gets longer, it grows in beam, decks, and systems faster than length alone. Boats from 60 to 80 feet are close enough in beam and height to share a bracket, so they use one per-foot rate.";

export const BRACKET_EDGES =
  "20 ft is included in the first bracket. 40 ft starts the next bracket. 60 ft starts the bracket shared with 80 ft, and 80 ft is included. Shorter than 20 ft or longer than 80 ft is a custom quote.";

export interface Bracket {
  id: "20-40" | "40-60" | "60-80";
  label: string;
  minFt: number;
  maxFt: number;
  includesMax: boolean;
  ratePerFoot: number;
  hoursPerMonth: number;
  hoursConfirmed: boolean;
  hoursDetail: string;
}

export const brackets: readonly Bracket[] = [
  {
    id: "20-40",
    label: "20–40 ft",
    minFt: 20,
    maxFt: 40,
    includesMax: false,
    ratePerFoot: 50,
    hoursPerMonth: 6,
    hoursConfirmed: true,
    hoursDetail: "Biweekly system checks · 6 hours / month",
  },
  {
    id: "40-60",
    label: "40–60 ft",
    minFt: 40,
    maxFt: 60,
    includesMax: false,
    ratePerFoot: 60,
    hoursPerMonth: 8,
    hoursConfirmed: true,
    hoursDetail: "8 hours / month",
  },
  {
    id: "60-80",
    label: "60–80 ft",
    minFt: 60,
    maxFt: 80,
    includesMax: true,
    ratePerFoot: 70,
    hoursPerMonth: 10,
    hoursConfirmed: false,
    hoursDetail: `10 hours / month · ${NEEDS_CONFIRMATION}`,
  },
];

export const includedServices = [
  "Onboard assessment and inspection",
  "Access to the app",
  "Biweekly system checks",
  "Three exterior washes",
  "Two interior cleanings",
  "Monthly bottom cleaning",
  "Project management",
  "On-demand crew referrals for captains, stewardesses, and mates, with 24 hours' notice",
  "Turnkey, fully hands-free",
] as const;

export const systemCheckCoverage = [
  "Breakers and equipment function",
  "A/C strainer cleaning",
  "Starting the engines and generator once a month",
] as const;

export interface AddOn {
  id: string;
  name: string;
  detail: string;
  /** Whole dollars. Placeholder until Las Olas confirms a rate. */
  unitPrice: number;
  confirmed: false;
}

export const ADD_ON_MAX = 12;

export const addOns: readonly AddOn[] = [
  {
    id: "wash",
    name: "Extra exterior washdown",
    detail: "An additional freshwater wash beyond the three included washes.",
    unitPrice: 185,
    confirmed: false,
  },
  {
    id: "bottom",
    name: "Extra bottom cleaning",
    detail: "An additional bottom cleaning beyond the monthly cleaning.",
    unitPrice: 340,
    confirmed: false,
  },
  {
    id: "interior",
    name: "Extra interior cleaning",
    detail: "An additional interior cleaning beyond the two included cleanings.",
    unitPrice: 220,
    confirmed: false,
  },
  {
    id: "wax",
    name: "Wax and polish",
    detail: "A wax and polish visit. Not part of the basic program.",
    unitPrice: 475,
    confirmed: false,
  },
  {
    id: "canvas",
    name: "Canvas and enclosure care",
    detail: "Clean and treat canvas, clears, and enclosures.",
    unitPrice: 265,
    confirmed: false,
  },
];

export type LengthParse =
  | { status: "empty" }
  | { status: "invalid" }
  | { status: "feet"; feet: number };

export type ManagementQuote =
  | { status: "empty"; message: string }
  | { status: "invalid"; message: string }
  | { status: "custom"; feet: number; feetLabel: string; message: string }
  | {
      status: "quoted";
      feet: number;
      feetLabel: string;
      bracket: Bracket;
      baseCents: number;
      formula: string;
    };

const lengthPattern = /^(\d+\.?\d*|\.\d+)\s*(?:ft|feet|')?$/i;

export function parseLength(input: string): LengthParse {
  const trimmed = input.trim();
  if (!trimmed) return { status: "empty" };
  const match = lengthPattern.exec(trimmed);
  if (!match) return { status: "invalid" };
  const feet = Number(match[1]);
  if (!Number.isFinite(feet)) return { status: "invalid" };
  return { status: "feet", feet };
}

export function formatFeet(feet: number): string {
  const rounded = Math.round(feet * 1000) / 1000;
  return Number(rounded.toFixed(3)).toString();
}

/** Monthly program fee in cents. Length is measured to a thousandth of a foot. */
export function monthlyBaseCents(feet: number, ratePerFoot: number): number {
  const thousandths = Math.round(feet * 1000);
  return Math.round((thousandths * ratePerFoot) / 10);
}

export function formatCents(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(cents / 100);
}

export function bracketForFeet(feet: number): Bracket | undefined {
  return brackets.find(
    (bracket) =>
      feet >= bracket.minFt &&
      (bracket.includesMax ? feet <= bracket.maxFt : feet < bracket.maxFt),
  );
}

export function quoteLength(input: string): ManagementQuote {
  const parsed = parseLength(input);
  if (parsed.status === "empty") {
    return {
      status: "empty",
      message: "Enter a length in feet to see the monthly estimate.",
    };
  }
  if (parsed.status === "invalid") {
    return {
      status: "invalid",
      message: "Enter the length in feet, such as 52 or 52.5.",
    };
  }
  const feetLabel = formatFeet(parsed.feet);
  const bracket = bracketForFeet(parsed.feet);
  if (!bracket) {
    const message =
      parsed.feet < brackets[0].minFt
        ? `${feetLabel} ft is shorter than 20 ft, so the basic program is a custom quote.`
        : `${feetLabel} ft is longer than 80 ft, so the basic program is a custom quote.`;
    return { status: "custom", feet: parsed.feet, feetLabel, message };
  }
  const baseCents = monthlyBaseCents(parsed.feet, bracket.ratePerFoot);
  return {
    status: "quoted",
    feet: parsed.feet,
    feetLabel,
    bracket,
    baseCents,
    formula: `${feetLabel} ft × $${bracket.ratePerFoot} / ft`,
  };
}

export function planLine(length: string): string {
  const quote = quoteLength(length);
  if (quote.status === "quoted") {
    return `${BASIC_PROGRAM_NAME} · ${formatCents(quote.baseCents)} / month`;
  }
  if (quote.status === "custom") return `${BASIC_PROGRAM_NAME} · Custom quote`;
  return BASIC_PROGRAM_NAME;
}

export function clampAddOnQuantity(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(ADD_ON_MAX, Math.trunc(value)));
}

export function addOnCents(quantities: Record<string, number>): number {
  return addOns.reduce((sum, addOn) => {
    const quantity = clampAddOnQuantity(quantities[addOn.id] ?? 0);
    return sum + quantity * addOn.unitPrice * 100;
  }, 0);
}

export interface AddOnRequestDraft {
  title: string;
  description: string;
  category: "Project management";
  priority: "routine";
}

export function buildAddOnRequest(options: {
  portalVesselName: string;
  estimateName: string;
  lengthInput: string;
  quantities: Record<string, number>;
}): AddOnRequestDraft | null {
  const chosen = addOns
    .map((addOn) => ({
      addOn,
      quantity: clampAddOnQuantity(options.quantities[addOn.id] ?? 0),
    }))
    .filter((item) => item.quantity > 0);
  if (!chosen.length) return null;
  const quote = quoteLength(options.lengthInput);
  if (quote.status === "empty" || quote.status === "invalid") return null;
  const name = (options.estimateName.trim() || options.portalVesselName).slice(
    0,
    120,
  );
  const extraCents = chosen.reduce(
    (sum, item) => sum + item.quantity * item.addOn.unitPrice * 100,
    0,
  );
  const lines = chosen.map(
    (item) =>
      `- ${item.addOn.name} × ${item.quantity} · ${formatCents(item.addOn.unitPrice * 100)} each · ${formatCents(item.quantity * item.addOn.unitPrice * 100)}`,
  );
  const programLine =
    quote.status === "quoted"
      ? `Basic management program: ${formatCents(quote.baseCents)} / month (${quote.bracket.label} at $${quote.bracket.ratePerFoot} / ft). ${BRACKET_NOTE}.`
      : `Basic management program: Custom quote. ${quote.message}`;
  const totalLine =
    quote.status === "quoted"
      ? `Illustrated total: ${formatCents(quote.baseCents + extraCents)} (monthly program plus these add-ons).`
      : `Illustrated total: Custom quote, plus ${formatCents(extraCents)} in placeholder add-ons.`;
  const filedOn =
    name.toLowerCase() === options.portalVesselName.trim().toLowerCase()
      ? `Filed on ${options.portalVesselName}.`
      : `Estimate name: ${name}. Filed on the portal vessel ${options.portalVesselName}.`;
  const description = [
    "Demonstration add-on request. No payment is collected and nothing is sent outside this preview.",
    filedOn,
    quote.status === "quoted" || quote.status === "custom"
      ? `Vessel length entered: ${quote.feetLabel} ft.`
      : "",
    programLine,
    `Add-ons (placeholder prices · ${NEEDS_CONFIRMATION}):`,
    ...lines,
    `Placeholder add-on subtotal: ${formatCents(extraCents)}.`,
    totalLine,
  ]
    .filter(Boolean)
    .join("\n");
  return {
    title: `Add-on care · ${name}`.slice(0, 160),
    description: description.slice(0, 6000),
    category: "Project management",
    priority: "routine",
  };
}
