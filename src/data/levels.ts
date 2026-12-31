export type TargetBlock = {
  label: string;
  kind:
    | "food"
    | "water"
    | "home"
    | "work"
    | "power"
    | "school"
    | "health"
    | "road"
    | "justice"
    | "safety";
  material: "cardboard" | "plastic" | "concrete";
};
export type Level = {
  seconds?: number;
  blast?: boolean;
  id: number;
  title: string;
  subtitle: string;
  balls: number;
  sky: string;
  targets: TargetBlock[];
  layout: number[];
};
const t = (
  label: string,
  kind: TargetBlock["kind"],
  material: TargetBlock["material"] = "plastic",
): TargetBlock => ({ label, kind, material });

export const LEVELS: Level[] = [
  {
    id: 1,
    title: "Our Streets",
    subtitle: "Clear the dust, litter and damaged roads.",
    balls: 5,
    sky: "#8BC7E8",
    layout: [2, 2, 2],
    targets: [
      t("DUST", "road", "cardboard"),
      t("DAMAGED ROADS", "road"),
      t("CLOGGED DRAINS", "water", "cardboard"),
      t("FLOODING", "water"),
      t("LITTER", "power", "cardboard"),
      t("POTHOLES", "road"),
    ],
  },
  {
    id: 2,
    title: "Clean Communities",
    subtitle: "Bring clean water, sanitation and better transport.",
    balls: 5,
    sky: "#8CB8D8",
    layout: [1, 3, 3],
    targets: [
      t("NO CLEAN WATER", "water"),
      t("POOR SANITATION", "health", "cardboard"),
      t("OPEN DRAINS", "water"),
      t("WASTE DUMPING", "road", "cardboard"),
      t("SLOW TRANSPORT", "work"),
      t("UNSAFE STOPS", "safety", "cardboard"),
      t("BROKEN PIPES", "water"),
    ],
  },
  {
    id: 3,
    title: "Education for All",
    subtitle: "Every child deserves a safe place and a fair chance to learn.",
    balls: 6,
    sky: "#9CCCE0",
    layout: [2, 2, 3],
    targets: [
      t("UNSAFE SCHOOLS", "school", "cardboard"),
      t("NO BOOKS", "school"),
      t("NO DESKS", "school", "cardboard"),
      t("FEW TEACHERS", "school"),
      t("HIGH SCHOOL COSTS", "work"),
      t("NO SCHOOL ACCESS", "school"),
      t("LOST CHANCES", "school", "cardboard"),
    ],
  },
  {
    id: 4,
    title: "Healthcare",
    subtitle: "Make essential care, staff and equipment accessible.",
    balls: 7,
    sky: "#9BC8D6",
    layout: [1, 3, 4],
    targets: [
      t("NO MEDICINE", "health"),
      t("FEW DOCTORS", "health"),
      t("BROKEN CLINICS", "health", "cardboard"),
      t("HIGH CARE COSTS", "work"),
      t("LONG QUEUES", "health", "cardboard"),
      t("NO EQUIPMENT", "health"),
      t("DEATH", "health", "plastic"),
      t("NO BEDS", "health"),
    ],
  },
  {
    id: 5,
    title: "Jobs & Opportunity",
    subtitle: "Talent needs decent work, fair pay and opportunity.",
    balls: 7,
    sky: "#A8C9DC",
    layout: [1, 3, 4],
    targets: [
      t("NO JOBS", "work", "concrete"),
      t("LOW WAGES", "work", "cardboard"),
      t("NO TRAINING", "school"),
      t("RISING RENT", "home"),
      t("FOOD INSECURITY", "food"),
      t("SHOP COSTS", "work", "cardboard"),
      t("POVERTY", "home"),
      t("NO OPENINGS", "work"),
    ],
  },
  {
    id: 6,
    title: "Power for Everyone",
    subtitle:
      "Reliable electricity helps homes, schools and businesses thrive.",
    balls: 8,
    sky: "#9FC4D7",
    layout: [2, 3, 3],
    targets: [
      t("BLACKOUTS", "power"),
      t("FAILED GRID", "power", "concrete"),
      t("DARK HOMES", "power", "cardboard"),
      t("HIGH ENERGY COSTS", "work"),
      t("DIESEL COSTS", "power", "cardboard"),
      t("GRID FAULTS", "power"),
      t("DARK SCHOOLS", "school"),
      t("SHUT SHOPS", "work", "cardboard"),
    ],
  },
  {
    id: 7,
    title: "Cost of Living",
    subtitle: "Tackle rising prices and the pressure on everyday families.",
    balls: 9,
    sky: "#A3C9D9",
    layout: [1, 2, 3, 3],
    targets: [
      t("HIGH FOOD PRICES", "food"),
      t("RISING RENT", "home"),
      t("INFLATION", "work", "concrete"),
      t("WEAK NAIRA", "work", "cardboard"),
      t("LOW BUYING POWER", "work"),
      t("TRANSPORT COSTS", "road"),
      t("BUSINESS COSTS", "work", "cardboard"),
      t("LOW INCOME", "work"),
      t("PRICE SPIKES", "food"),
    ],
  },
  {
    id: 8,
    title: "Community Safety",
    subtitle: "Support safer communities and stronger emergency response.",
    balls: 9,
    sky: "#8DB7D1",
    layout: [2, 3, 4],
    targets: [
      t("INSECURITY", "safety", "concrete"),
      t("KIDNAPPING", "safety", "cardboard"),
      t("BANDITRY", "safety"),
      t("CLASHES", "safety", "cardboard"),
      t("SLOW RESPONSE", "safety"),
      t("DARK ROADS", "power"),
      t("WEAK SUPPORT", "safety", "cardboard"),
      t("TRAFFICKING", "safety"),
      t("COMMUNITY FEAR", "safety"),
    ],
  },
  {
    id: 9,
    title: "Good Governance",
    subtitle: "Demand transparency, accountability and public service.",
    balls: 10,
    sky: "#92BBD5",
    layout: [3, 3, 4],
    targets: [
      t("CORRUPTION", "justice", "concrete"),
      t("WASTED PUBLIC FUNDS", "justice"),
      t("SECRECY", "justice", "cardboard"),
      t("VOTE RIGGING", "justice"),
      t("WEAK LAWS", "justice", "cardboard"),
      t("ABUSE OF OFFICE", "justice"),
      t("NO OVERSIGHT", "justice"),
      t("SECRET DEALS", "justice", "cardboard"),
      t("POOR SERVICES", "work"),
      t("LOST TRUST", "justice"),
    ],
  },
  {
    id: 10,
    title: "The Big Challenge",
    subtitle: "A better future is built by solving problems together.",
    balls: 12,
    sky: "#83B2D0",
    layout: [1, 3, 4, 4],
    targets: [
      t("NO FOOD", "food", "concrete"),
      t("BLACKOUTS", "power"),
      t("NO MEDICINE", "health"),
      t("DAMAGED ROADS", "road"),
      t("NO JOBS", "work"),
      t("NO CLEAN WATER", "water"),
      t("WEAK LAWS", "justice"),
      t("UNSAFE STREETS", "safety"),
      t("HIGH PRICES", "work"),
      t("NO BOOKS", "school"),
      t("FLOODING", "water", "cardboard"),
      t("WASTED FUNDS", "justice"),
    ],
  },
];

export const COLORS: Record<TargetBlock["kind"], string> = {
  food: "#E67E22",
  water: "#299CC7",
  home: "#C57C4D",
  work: "#D7A13A",
  power: "#5C6375",
  school: "#D9B54A",
  health: "#E06F68",
  road: "#727B82",
  justice: "#8067A8",
  safety: "#4D8A78",
};

export const tiers = {
  cardboard: { hp: 1, color: 0xffab3c },
  plastic: { hp: 2, color: 0x26dcf7 },
  concrete: { hp: 3, color: 0xacaec7 },
};
