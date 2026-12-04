/** Demo stand-ins for the two owners. Not real names or portraits. */
export const NEEDS_CONFIRMATION_LABEL = "needs Las Olas confirmation";

export interface DemoOwner {
  id: "captain" | "mechanic";
  role: "Captain" | "Mechanic";
  name: string;
  initials: string;
  note: string;
}

export const demoOwners: readonly DemoOwner[] = [
  {
    id: "captain",
    role: "Captain",
    name: "Ellis Ward",
    initials: "EW",
    note: `Demo placeholder name and portrait · ${NEEDS_CONFIRMATION_LABEL}.`,
  },
  {
    id: "mechanic",
    role: "Mechanic",
    name: "Riley Cho",
    initials: "RC",
    note: `Demo placeholder name and portrait · ${NEEDS_CONFIRMATION_LABEL}.`,
  },
];
