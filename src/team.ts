/** Placeholder owners. Wording matches the marketing site. Not real people. */

export interface DemoOwner {
  id: "captain" | "mechanic";
  role: "Captain" | "Mechanic";
  name: string;
  note: string;
  frameLabel: string;
}

export const demoOwners: readonly DemoOwner[] = [
  {
    id: "captain",
    role: "Captain",
    name: "Captain [Name — needs Las Olas confirmation]",
    frameLabel: "PHOTO NEEDED",
    note: "License class, sea time, and a biography need Las Olas confirmation. This portrait is an empty frame, not a photograph of a person.",
  },
  {
    id: "mechanic",
    role: "Mechanic",
    name: "Mechanic [Name — needs Las Olas confirmation]",
    frameLabel: "PHOTO NEEDED",
    note: "Trade background, certifications, and a biography need Las Olas confirmation. This portrait is an empty frame, not a photograph of a person.",
  },
];
