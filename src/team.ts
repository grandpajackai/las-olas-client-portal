/** Jake Marcusky and Nelson Pastor. Bios follow the Dec 14 sources. */

export interface OwnerCertification {
  name: string;
  detail: string;
}

export interface DemoOwner {
  id: "captain" | "specialist";
  name: string;
  role: "Captain" | "Multi-System Marine Specialist";
  partnership: "Partner";
  bio: string;
  closing?: string;
  certifications?: readonly OwnerCertification[];
  alt: string;
}

export const demoOwners: readonly DemoOwner[] = [
  {
    id: "captain",
    name: "Jake Marcusky",
    role: "Captain",
    partnership: "Partner",
    bio: "Jake Marcusky is a Partner and Captain at Las Olas Yacht Management. A USCG 100 Ton licensed captain with STCW training, Jake has worked on the water since 2018 and has captained since 2019, looking after vessels from 25 to 112 ft around Fort Lauderdale, Miami and the Bahamas. His background covers yacht operations, scheduled maintenance programs, project management during refit and yard periods, budgeting, and managing crew and outside contractors.",
    alt: "Portrait of Jake Marcusky, Partner and Captain at Las Olas Yacht Management",
  },
  {
    id: "specialist",
    name: "Nelson Pastor",
    role: "Multi-System Marine Specialist",
    partnership: "Partner",
    bio: "As a Partner at Las Olas Yacht Management, Nelson Pastor leads technical operations, preventative maintenance strategy, and onboard systems oversight for the company's managed fleet. Nelson brings direct, factory-certified technical proficiency to our operations:",
    certifications: [
      {
        name: "Marine Electrical & Electronics",
        detail:
          "ABYC Certified in Marine Electrical and a Basic NMEA Marine Electronics Installer (BMEI).",
      },
      {
        name: "Gyro Stabilization",
        detail: "Factory-trained and CSIC Certified by Seakeeper.",
      },
      {
        name: "Marine HVAC & Refrigeration",
        detail:
          "EPA Section 608 Certified and Technicold Certified for chilled-water systems.",
      },
      {
        name: "Power Generation",
        detail:
          "Northern Lights Certified for marine generator maintenance, load management, and troubleshooting.",
      },
    ],
    closing:
      "Dedicated to protecting vessel value and eliminating unexpected downtime, Nelson gives yacht owners and captains total peace of mind, ensuring their yacht is always ready to untie and head offshore.",
    alt: "Portrait of Nelson Pastor, Partner and Multi-System Marine Specialist at Las Olas Yacht Management",
  },
];
