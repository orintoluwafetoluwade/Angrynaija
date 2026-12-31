import { LEVELS, Level } from "../data/levels";
export const modes = ["Story", "Time Trials", "Blast Run"] as const;
export type Mode = (typeof modes)[number];
export const awards = [
  "FIRST WIN",
  "HALFWAY HERO",
  "STAR COLLECTOR",
  "NAIJA CHAMPION",
  "LAGOS EXPRESS",
  "BLAST MASTER",
];
export const needs = [
  "Finish a story stop",
  "Clear five story stops",
  "Earn 15 story stars",
  "Finish all ten story stops",
  "Finish all ten time trials",
  "Finish ten blast runs",
];
export const route = [
  [
    "Last bus",
    "The band left its talking drum in Yaba. Clear the junction before the last danfo leaves.",
  ],
  [
    "Market dash",
    "A trader found the drum! Open a path through the market to her stall.",
  ],
  [
    "School bell",
    "The school band knows the rhythm. Clear the crossing so they can join.",
  ],
  [
    "Siren lane",
    "An ambulance needs the lane. Clear the road before the convoy rolls through.",
  ],
  [
    "Airport run",
    "The guest singer just landed. Get the shuttle off the airport road.",
  ],
  [
    "Lights out",
    "The stage has gone dark. Free the generator truck from the queue.",
  ],
  [
    "Food convoy",
    "The jollof is getting cold. Get the caterers through the street.",
  ],
  [
    "Bridge sprint",
    "Rain on the bridge! Clear the drains and get the band across.",
  ],
  [
    "The permit",
    "One stamp left. Make a path to the festival office before it closes.",
  ],
  [
    "Showtime",
    "The crowd is counting down. Clear the square and let the drummer lead the parade!",
  ],
];
export function stageFor(mode: Mode, id: number): Level {
  const base = LEVELS[id - 1];
  if (mode === "Story") return base;
  const timed = mode === "Time Trials";
  const n = 8 + Math.floor((id - 1) * 0.9);
  const rows = n <= 9 ? 3 : 4;
  const layout = Array.from({ length: rows }, (_, i) =>
    Math.floor((n + i) / rows),
  );
  return {
    ...base,
    title: timed ? route[id - 1][0] : "Blast • " + base.title,
    subtitle: timed
      ? route[id - 1][1]
      : "Every shot explodes. Aim between stacks and clear the street with fewer balls.",
    layout,
    targets: Array.from(
      { length: n },
      (_, i) =>
        base.targets[i] ??
        LEVELS[(id + 1) % 10].targets[i - base.targets.length],
    ),
    balls: timed ? 14 + id : 4 + Math.ceil(id * 0.8),
    seconds: timed ? 108 - 4 * id : undefined,
    blast: !timed,
  };
}
export type BallDesign = {
  color: string;
  trim: string;
  pattern: number;
  shape: number;
};
export const standard: BallDesign = {
  color: "#00ba8a",
  trim: "#fff7cf",
  pattern: 0,
  shape: 0,
};
export const defaults = {
  fps: 60,
  quality: 1,
  counter: false,
  vibrate: true,
  music: true,
  sound: true,
};
export type Options = typeof defaults;
