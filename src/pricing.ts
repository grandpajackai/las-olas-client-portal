/**
 * Calculator for the shared price file. Rates live only in ../pricing.json,
 * copied from the marketing site. Do not type a second rate table here.
 * Monthly cents = round(lengthHundredths * rateCentsPerFoot / 100), half up.
 * The same rounding is in the marketing site's pricing engine.
 */
import catalog from "../pricing.json";

export const pricing = catalog;

export const BASIC_PROGRAM_NAME = catalog.program.name;
/** Staff-facing note. The shared price file does not carry review labels. */
export const BRACKET_NOTE = "To confirm with Las Olas";
export const BRACKET_REASON = catalog.brackets
  .map((bracket) => `${bracket.storyTitle}. ${bracket.story}`)
  .join(" ");
/** Shown on a filed add-on request. The shared file marks add-on rates as placeholders. */
export const ADDON_CHARGE_NOTE = "Placeholder prices, per foot per visit.";
export const ADD_ON_MAX = catalog.addonDefaults.maxQuantity;

export const includedServices = catalog.included.map((item) => item.name);
export const BUDGETARY_ESTIMATE =
  "Budgetary estimate, not a final quote. We'll call you, send a proposal, and you sign when ready.";
export const YOUR_PACKAGE = "Your package";
const PACKAGE_VISIT_REPORT =
  "A visit report sent to the owner after each visit, in the app";
export const PACKAGE_REACH_OUT = "Questions? Reach out";

export function packageInclusions(hoursPerMonth: number): readonly string[] {
  const washdowns =
    catalog.included.find((item) => item.id === "washes")?.name ?? "Two washdowns a month";
  return [
    `${hoursPerMonth} system-check hours a month`,
    washdowns,
    PACKAGE_VISIT_REPORT,
    PACKAGE_REACH_OUT,
  ];
}

export const systemCheckCoverage = catalog.systemCheck.covers;
export const systemCheckNote =
  "System checks are listed as biweekly. Starting the engines and the generator is listed as once a month. How that monthly start sits inside the biweekly visits needs Las Olas confirmation.";

export interface AddOn {
  id: string;
  name: string;
  detail: string;
  rateCentsPerFoot: number;
  confirmed: false;
}

export const addOns: readonly AddOn[] = catalog.addons.map((addon) => ({
  id: addon.id,
  name: addon.name,
  detail: addon.blurb,
  rateCentsPerFoot: addon.rateCentsPerFoot,
  confirmed: false,
}));

interface BracketView {
  id: string;
  label: string;
  ratePerFoot: number;
  hoursPerMonth: number;
  hoursConfirmed: boolean;
  hoursDetail: string;
}

export type ManagementQuote =
  | { status: "empty"; message: string }
  | { status: "invalid"; message: string }
  | {
      status: "custom";
      feetLabel: string;
      lengthLabel: string;
      message: string;
    }
  | {
      status: "quoted";
      hundredths: number;
      feetLabel: string;
      lengthLabel: string;
      bracket: BracketView;
      baseCents: number;
      addonCents: number;
      totalCents: number;
      formula: string;
    };

function divRound100(product: number): number {
  const sign = product < 0 ? -1 : 1;
  const magnitude = Math.abs(product);
  return sign * Math.floor((magnitude + 50) / 100);
}

export function formatCents(cents: number): string {
  const negative = cents < 0;
  const amount = Math.abs(Math.round(cents));
  const dollars = Math.floor(amount / 100);
  const remainder = amount % 100;
  const grouped = String(dollars).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${negative ? "-" : ""}$${grouped}.${String(remainder).padStart(2, "0")}`;
}

function formatFeet(hundredths: number): string {
  const negative = hundredths < 0;
  const amount = Math.abs(hundredths);
  const whole = Math.floor(amount / 100);
  const fraction = amount % 100;
  let body = String(whole);
  if (fraction !== 0) {
    body =
      fraction % 10 === 0
        ? `${whole}.${fraction / 10}`
        : `${whole}.${String(fraction).padStart(2, "0")}`;
  }
  return `${negative ? "-" : ""}${body} ft`;
}

function feetToHundredths(feet: number): number {
  return Math.round(Number(feet) * 100);
}

type LengthParse =
  | { status: "empty" }
  | { status: "invalid"; reason?: "nonpositive" }
  | { status: "ok"; hundredths: number };

function parseLength(raw: string): LengthParse {
  if (raw == null) return { status: "empty" };
  let text = String(raw).trim().toLowerCase();
  if (!text) return { status: "empty" };
  text = text.replace(/\s+/g, "");
  text = text.replace(/\.+$/g, "");
  text = text.replace(/(feet|foot|ft)$/g, "");
  text = text.replace(/\.+$/g, "");
  if (!text) return { status: "empty" };
  if (!/^\d+(\.\d{0,2})?$/.test(text) || text.length > 8) return { status: "invalid" };
  const parts = text.split(".");
  const whole = parts[0];
  const fraction = parts[1] || "";
  if (whole.length > 4) return { status: "invalid" };
  const hundredths = Number(whole) * 100 + Number((fraction + "00").slice(0, 2));
  if (!Number.isSafeInteger(hundredths)) return { status: "invalid" };
  if (hundredths <= 0) return { status: "invalid", reason: "nonpositive" };
  return { status: "ok", hundredths };
}

function inBracket(hundredths: number, bracket: (typeof catalog.brackets)[number]): boolean {
  const minimum = feetToHundredths(bracket.minFt);
  const maximum = feetToHundredths(bracket.maxFt);
  const aboveFloor = bracket.minInclusive ? hundredths >= minimum : hundredths > minimum;
  const belowCeiling = bracket.maxInclusive ? hundredths <= maximum : hundredths < maximum;
  return aboveFloor && belowCeiling;
}

function hoursDetail(bracket: (typeof catalog.brackets)[number]): string {
  return `${bracket.systemCheckHoursPerMonth} hours / month`;
}

function bracketView(bracket: (typeof catalog.brackets)[number]): BracketView {
  return {
    id: bracket.id,
    label: bracket.label,
    ratePerFoot: bracket.rateCentsPerFoot / 100,
    hoursPerMonth: bracket.systemCheckHoursPerMonth,
    hoursConfirmed: bracket.hoursStatus === "stated",
    hoursDetail: hoursDetail(bracket),
  };
}

export const managementPackages = catalog.brackets.map((bracket) => bracketView(bracket));

export function clampAddOnQuantity(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  return Math.min(ADD_ON_MAX, Math.floor(value));
}

export function addonLineCents(hundredths: number, rateCentsPerFoot: number, quantity: number): number {
  return divRound100(hundredths * rateCentsPerFoot * quantity);
}

export function quoteLength(input: string, quantities: Record<string, number> = {}): ManagementQuote {
  const parsed = parseLength(input);
  if (parsed.status === "empty") {
    return { status: "empty", message: "Enter a length in feet to see the monthly estimate." };
  }
  if (parsed.status === "invalid") {
    return {
      status: "invalid",
      message:
        parsed.reason === "nonpositive"
          ? "Enter a length greater than zero. For example, 52 or 39.9."
          : "Use a length in feet, up to two decimal places. For example, 52 or 39.9.",
    };
  }
  const lengthLabel = formatFeet(parsed.hundredths);
  const feetLabel = lengthLabel.replace(/ ft$/, "");
  const bracket = catalog.brackets.find((item) => inBracket(parsed.hundredths, item));
  if (!bracket) {
    const first = catalog.brackets[0];
    const last = catalog.brackets[catalog.brackets.length - 1];
    return {
      status: "custom",
      feetLabel,
      lengthLabel,
      message: `Custom quote. Our packages cover ${first.minFt}–${last.maxFt} ft. Lengths outside that span are quoted individually.`,
    };
  }
  const baseCents = divRound100(parsed.hundredths * bracket.rateCentsPerFoot);
  const addonCents = addOns.reduce((sum, addon) => {
    const quantity = clampAddOnQuantity(quantities[addon.id] ?? 0);
    if (!quantity) return sum;
    return sum + addonLineCents(parsed.hundredths, addon.rateCentsPerFoot, quantity);
  }, 0);
  const view = bracketView(bracket);
  return {
    status: "quoted",
    hundredths: parsed.hundredths,
    feetLabel,
    lengthLabel,
    bracket: view,
    baseCents,
    addonCents,
    totalCents: baseCents + addonCents,
    formula: `${lengthLabel} × $${view.ratePerFoot} / ft`,
  };
}

export function planLine(length: string): string {
  const quote = quoteLength(length);
  if (quote.status === "quoted") return `${BASIC_PROGRAM_NAME} · ${formatCents(quote.baseCents)} / month`;
  if (quote.status === "custom") return `${BASIC_PROGRAM_NAME} · Custom quote`;
  return BASIC_PROGRAM_NAME;
}

export function addOnCents(lengthInput: string, quantities: Record<string, number>): number {
  const quote = quoteLength(lengthInput, quantities);
  return quote.status === "quoted" ? quote.addonCents : 0;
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
    .map((addon) => ({ addon, quantity: clampAddOnQuantity(options.quantities[addon.id] ?? 0) }))
    .filter((item) => item.quantity > 0);
  if (!chosen.length) return null;
  const quote = quoteLength(options.lengthInput, options.quantities);
  if (quote.status === "empty" || quote.status === "invalid") return null;
  const name = (options.estimateName.trim() || options.portalVesselName).slice(0, 120);
  const filedOn =
    name.toLowerCase() === options.portalVesselName.trim().toLowerCase()
      ? `Filed on ${options.portalVesselName}.`
      : `Estimate name: ${name}. Filed on the portal vessel ${options.portalVesselName}.`;
  const lines = chosen.map((item) => {
    const rate = formatCents(item.addon.rateCentsPerFoot);
    if (quote.status === "quoted") {
      const cents = addonLineCents(quote.hundredths, item.addon.rateCentsPerFoot, item.quantity);
      return `- ${item.addon.name} × ${item.quantity} · ${rate} / ft / visit · ${formatCents(cents)}`;
    }
    return `- ${item.addon.name} × ${item.quantity} · ${rate} / ft / visit · listed, not added into a dollar total`;
  });
  const moneyLines =
    quote.status === "quoted"
      ? [
          `Monthly program fee: ${formatCents(quote.baseCents)}. Your package: ${quote.bracket.label} at $${quote.bracket.ratePerFoot} per foot.`,
          `Add-ons, per visit: ${formatCents(quote.addonCents)}.`,
          `Combined total: ${formatCents(quote.totalCents)}.`,
        ]
      : [
          `Monthly program fee: Custom quote. ${quote.message}`,
          "Add-ons, per visit, are listed and are not added into a dollar total.",
          "Combined total: Custom quote.",
        ];
  const description = [
    "Demonstration add-on request. No payment is collected and nothing is sent outside this preview.",
    filedOn,
    `Vessel length entered: ${quote.lengthLabel}.`,
    ...moneyLines,
    `Add-ons (${ADDON_CHARGE_NOTE}):`,
    ...lines,
  ].join("\n");
  return {
    title: `Add-on care · ${name}`.slice(0, 160),
    description: description.slice(0, 6000),
    category: "Project management",
    priority: "routine",
  };
}
