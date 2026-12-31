export const crew = [
  {
    name: "Peter",
    kind: "The powerhouse",
    skin: "#874124",
    shirt: "#fa5149",
    card: "#ffe284",
  },
  {
    name: "Bola",
    kind: "The sprinter",
    skin: "#b96136",
    shirt: "#ed4386",
    card: "#ffc0db",
  },
  {
    name: "Abubakar",
    kind: "The ace",
    skin: "#71391f",
    shirt: "#008daa",
    card: "#8ff9e4",
  },
];
export const items = [
  { name: "Extra ball", cost: 30, desc: "Add one ball to this round." },
  { name: "Iron shot", cost: 40, desc: "Triple the weight of your next ball." },
  {
    name: "Blast ball",
    cost: 60,
    desc: "Your next hit breaks nearby blocks too.",
  },
];
export type Look = {
  face?: number;
  accessory?: number;
  hair?: string;
  shorts?: string;
  shoes?: string;
  trim?: string;
  style: number;
  build: number;
  skin: string;
  shirt: string;
};
export const original: Look = {
  style: 1,
  build: 0,
  skin: "#9b4f29",
  shirt: "#7847da",
};
