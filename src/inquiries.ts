/**
 * Static sample inquiries for the management preview.
 * Nothing here is fetched, posted, or stored. Do not add a client or a service.
 */
import { BASIC_PROGRAM_NAME, formatCents, packageInclusions, quoteLength } from "./pricing";

export const SAMPLE_INQUIRY_NOTE =
  "Sample inquiries for this preview. Nothing on this list was submitted, and nothing is sent.";

export interface SampleInquiry {
  id: string;
  ownerName: string;
  vesselName: string;
  lengthInput: string;
  interest: string;
}

export const sampleInquiries: readonly SampleInquiry[] = [
  {
    id: "sample-52",
    ownerName: "Avery Sample",
    vesselName: "Sample 52",
    lengthInput: "52",
    interest: "Asked for a budgetary estimate.",
  },
  {
    id: "sample-72",
    ownerName: "Blake Sample",
    vesselName: "Sample 72",
    lengthInput: "72",
    interest: "Asked for a budgetary estimate.",
  },
  {
    id: "sample-32",
    ownerName: "Quinn Sample",
    vesselName: "Sample 32",
    lengthInput: "32",
    interest: "Asked for a budgetary estimate.",
  },
];

export interface PresentedInquiry extends SampleInquiry {
  sample: true;
  lengthLabel: string;
  packageLabel: string;
  rateLabel: string;
  estimate: string;
  program: string;
  inclusions: readonly string[];
}

export function presentInquiry(inquiry: SampleInquiry): PresentedInquiry {
  const quote = quoteLength(inquiry.lengthInput);
  const lengthLabel =
    quote.status === "quoted" || quote.status === "custom"
      ? quote.lengthLabel
      : inquiry.lengthInput;
  if (quote.status !== "quoted") {
    return {
      ...inquiry,
      sample: true,
      lengthLabel,
      packageLabel: "Custom quote",
      rateLabel: "",
      estimate: "Custom quote",
      program: BASIC_PROGRAM_NAME,
      inclusions: [],
    };
  }
  return {
    ...inquiry,
    sample: true,
    lengthLabel,
    packageLabel: `Your package · ${quote.bracket.label}`,
    rateLabel: `$${quote.bracket.ratePerFoot} per foot`,
    estimate: formatCents(quote.baseCents),
    program: BASIC_PROGRAM_NAME,
    inclusions: packageInclusions(quote.bracket.hoursPerMonth),
  };
}
