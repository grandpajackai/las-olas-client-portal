/** Titles only. Names and photographs are not invented. */

export const OWNER_CAPTION = "Name and photograph to come.";

export interface DemoOwner {
  id: "captain" | "mechanic";
  role: "Captain" | "Mechanic";
}

export const demoOwners: readonly DemoOwner[] = [
  { id: "captain", role: "Captain" },
  { id: "mechanic", role: "Mechanic" },
];
