import { fleet, types, hull, intersects, streetPeople } from "./mobility";
import type { Look } from "../game/crew";
import { governors, presidency } from "./rosters";
export const states = Object.keys(governors);
export type Candidate = { name: string; look: Look };
export const colours = [
  "#00bc87",
  "#ff5066",
  "#3a8afc",
  "#ffb000",
  "#ab60ef",
  "#08c6dc",
];
export function slate(state: string, custom?: Candidate): Candidate[] {
  const region = states.indexOf(state) + 1;
  const names = state ? governors[state as keyof typeof governors] : presidency;
  return names.map((name, i) => {
    const shirt = colours[i];
    const seed = region * 7 + i;
    return i === names.length - 1 && custom
      ? custom
      : {
          name,
          look: {
            shirt,
            skin: [
              "#8b462b",
              "#6d3420",
              "#ab603b",
              "#824229",
              "#9b4e31",
              "#633018",
            ][seed % 6],
            build: seed % 6,
            style: seed % 6,
            face: seed % 5,
            accessory: (i + region) % 5,
            shorts: ["#172c42", "#253451", "#331f4b"][i % 3],
            trim: "#ffe693",
          },
        };
  });
}
export type Mode = "Political Race" | "Campaign";
export type Phase =
  "ready" | "play" | "out" | "vote" | "results" | "convoy" | "oath";
export type Wallet = { coins: number; keys: number; funds: number };
export type Point = { x: number; z: number };
export const clamp = (x: number, l: number, h: number) =>
  Math.min(h, Math.max(l, x));
export const distance = (a: Point, b: Point) =>
  Math.hypot(a.x - b.x, a.z - b.z);
export const sectors = [
  "Yaba",
  "Tejuosho",
  "Surulere",
  "Marina",
  "Lagoon Bridge",
  "Independence Sq",
];
export const finish = 1200;
export const sectorsAt = (z: number) =>
  sectors[clamp(Math.floor(z / 200), 0, 5)];
export const obstacleNames = [
  "Litter",
  "Corruption",
  "Bad roads",
  "Car",
  "Closed danfo",
  "Open danfo",
];
export const bonuses = ["Street Guard", "Zobo rush", "Sky Lift", "Magnet"];
export type Gate = Point & {
  kind: number;
  w: number;
  speed?: number;
  variant?: string;
};
export type Pickup = Point & { kind: number; taken: boolean; trail?: number };
export function course(seed: number) {
  const gates: Gate[] = [],
    items: Pickup[] = [];
  let value = seed + 513;
  const rnd = () => (value = (value * 16807) % 2147483647) / 2147483647;
  for (
    let i = 0, z = 40;
    z < finish - 22;
    i++, z += Math.round(38 - i * 0.38 + rnd() * 6)
  ) {
    const k = [0, 2, 5, 3, 1, 4, 2, 3, 0, 1, 5, 4][i % 12];
    const x = i < 3 ? 0 : (rnd() - 0.5) * (k < 3 ? 4 : 7.5);
    const variant =
      i < 6
        ? undefined
        : k === 0
          ? "Flood"
          : k === 1 && i % 3 === 0
            ? "Roadworks"
            : k === 2
              ? "Low wires"
              : k === 3 && i % 2
                ? "Refuse cart"
                : undefined;
    gates.push({
      kind: k,
      x: clamp(
        x,
        -(3.82 - [1.9, 3.1, 2.5, 1, 1.28, 1.28][k]),
        3.82 - [1.9, 3.1, 2.5, 1, 1.28, 1.28][k],
      ),
      z,
      variant,
      w: [3.8, 6.2, 5, 1.95, 2.55, 2.55][k],
    });
    if (i > 6 && Math.abs(x) > 0.7 && k !== 5)
      gates.push({
        x: i % 2 ? -5.04 : 5.04,
        z,
        w: 1.95,
        kind: 3,
        speed: i % 2 ? 6 : -8,
      });
    const px = i < 3 ? 0 : (rnd() - 0.5) * 7;
    for (let j = 0; j < 4; j++)
      items.push({
        kind: -1,
        taken: false,
        trail: i,
        x: px,
        z: z - 23 + j * 2.4,
      });
    if (i % 2 === 0)
      items.push({
        kind: [0, 1, 3, 2][(i / 2) % 4],
        taken: false,
        x: i === 0 ? 0 : px,
        z: z - 12,
      });
  }
  return { gates, items };
}
export const jobs = [
  ["Roast corn & boli", "Mama Remi", 0, 16, 2.2],
  ["Give people money", "Relief fund", 50, 12, 1],
  ["Pick up riders", "Free danfo", 0, 44, 2.4],
  ["Drill borehole", "Water works", 250, 34, 2.8],
  ["Renovate school", "Primary school", 300, 40, 3.2],
  ["Clear drains", "Drainage", 0, 18, 2.6],
  ["Stock clinic", "Health centre", 150, 27, 2],
  ["Repair lights", "Light up", 100, 23, 1.7],
  ["Plant trees", "Green park", 0, 17, 2],
  ["Fix potholes", "Road crew", 0, 20, 2.8],
  ["Sell for Mama Remi", "Boli stand", 0, 18, 2],
  ["Run food bank", "Food bank", 100, 24, 1.8],
  ["Sort recyclables", "Recycling", 0, 16, 1.8],
  ["Install solar panels", "Solar hub", 200, 32, 2.6],
  ["Restock the library", "Book drive", 50, 19, 1.6],
  ["Set up a water stand", "Clean water", 0, 17, 1.8],
  ["Fix market stalls", "Market repairs", 0, 21, 2.5],
  ["Build a football goal", "Youth sports", 100, 24, 2.2],
  ["Provide first aid", "First aid", 0, 18, 2],
  ["Open a phone charger", "Charging hub", 50, 19, 1.7],
  ["Repair the bus shelter", "Bus stop", 100, 24, 2.7],
  ["Repaint the crossing", "Safe crossing", 0, 20, 2.2],
  ["Give out farm seedlings", "Nursery", 0, 18, 1.9],
  ["Deliver school packs", "School supplies", 50, 19, 1.7],
] as const;
export const districts = [
  "Ojuelegba",
  "Iponri",
  "Idumota",
  "Onikan",
  "Marina",
  "Ikoyi",
];
export type Site = Point & { id: number; kind: number };
// South to north, west to east. Two stops for each service and a third park.
const layout = [
  12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 0, 22, 23, 12, 13, 7, 8, 5, 7, 14, 15,
  3, 4, 2, 0, 1, 16, 17, 18, 1, 6, 3, 4, 19, 20, 21, 22, 23, 8, 9, 10, 11, 5, 6,
  2, 8, 9, 10, 11,
];
export const city: Site[] = layout.map((kind, id) => ({
  id,
  kind,
  x: ((id % 7) - 3) * 40,
  z: (Math.floor(id / 7) - 3) * 40,
}));

// Optional pairs can be finished in either order and at any matching stop.
const partnerships = [
  [0, 10, "Market day"],
  [1, 11, "Food relief"],
  [2, 20, "Better buses"],
  [3, 15, "Clean water"],
  [4, 23, "Back to school"],
  [5, 12, "Clean streets"],
  [6, 18, "Health drive"],
  [7, 13, "Solar streets"],
  [8, 22, "Green Lagos"],
  [9, 21, "Safer roads"],
  [14, 19, "Study hub"],
  [16, 17, "Market sports"],
] as const;
export const area = (p: Point) =>
  districts[(p.z > 0 ? 3 : 0) + clamp(Math.floor((p.x + 135) / 90), 0, 2)];
export function onStreet(x: number, z: number, buffer = 0) {
  return (
    Math.abs(x) <= 131 &&
    Math.abs(z) <= 131 &&
    (Math.abs(x - Math.round(x / 40) * 40) <= 8 - buffer ||
      Math.abs(z - Math.round(z / 40) * 40) <= 8 - buffer)
  );
}
function contestant(c: Candidate, id: number, race: boolean) {
  return {
    ...c,
    id,
    x: race ? [0, -2, 2, -4, 4, 1][id] : city[[24, 0, 12, 36, 47, 27][id]].x,
    z: race
      ? id === 5
        ? -1.8
        : 0
      : city[[24, 0, 12, 36, 47, 27][id]].z - (id ? 0 : 3),
    points: 0,
    heading: 0,
    run: 0,
    stun: 0,
    shield: 0,
    boost: 0,
    lift: 0,
    magnet: 0,
    slide: 0,
    air: 0,
    ride: 0,
    departure: 0,
    busX: 0,
    busZ: 0,
    immune: 0,
    dead: false,
    time: 0,
    task: -1,
    wait: 0,
    done: new Set<number>(),
    pace: 0,
    dx: 0,
    traffic: 0,
  };
}
export type Actor = ReturnType<typeof contestant>;
export const difficulties = [
  "Very easy",
  "Easy",
  "Medium",
  "Hard",
  "Very hard",
];
export function archDistance(z: number) {
  return Math.min(
    Math.abs(finish - z),
    Math.abs(19 + 200 * clamp(Math.round((z - 19) / 200), 0, 5) - z),
  );
}
export function heightOf(a: Actor) {
  if (a.lift > 0) {
    const rise = clamp((18 - archDistance(a.z)) / 15, 0, 1);
    const flight = Math.min(1, a.lift * 2, (8 - a.lift) * 2);
    return (4.7 + 3.4 * rise * rise * (3 - 2 * rise)) * flight;
  }
  if (a.ride > 0) return 0.42;
  return a.air > 0 ? 2.1 * Math.sin((Math.PI * a.air) / 0.96) : 0;
}
const timers = [
  "boost",
  "immune",
  "ride",
  "air",
  "slide",
  "lift",
  "magnet",
  "stun",
] as const;
export class Round {
  intensity = 2;
  get botFactor() {
    return [0.65, 0.82, 1, 1.12, 1.26][this.intensity];
  }
  view = 0;
  yaw = 0;
  tilt = 0;
  phase: Phase = "ready";
  actors: Actor[];
  player: Actor;
  track: ReturnType<typeof course>;
  clock = 0;
  timer = 0;
  stage = 0;
  message = "";
  messageTime = 0;
  ping = 0;
  punch = 0;
  race: boolean;
  stick = { x: 0, z: 0 };
  steer = 0;
  earned = 0;
  total = 0;
  awarded = false;
  waypoint = 24;
  // Skipping dismisses this encounter, without completing the job.
  private dismissed = -1;
  passenger = -1;
  money = 0;
  gift: Point = { x: 0, z: 0 };
  actionTime = 0;
  driverHeading = 0;
  busTravel = 0;
  alighting: { x: number; z: number; angle: number; left: number } | null =
    null;
  training = false;
  cars = fleet();
  pedestrians = streetPeople(0);
  vehicle = -1;
  get driving() {
    return this.vehicle >= 0 || this.passenger >= 0;
  }
  get kind() {
    return this.passenger >= 0 ? 3 : (this.cars[this.vehicle]?.kind ?? 0);
  }
  wheelAngle = 0;
  slip = 0;
  drifting = false;
  skid: { x: number; z: number; angle: number; time: number }[] = [];
  speed = 0;
  gas = false;
  brake = false;
  reverseDelay = 0;
  turn = 0;
  control = 0;
  resetPedals() {
    this.gas = this.brake = false;
    this.turn = this.reverseDelay = 0;
  }
  parked() {
    if (
      this.race ||
      this.phase !== "play" ||
      this.driving ||
      this.player.task >= 0
    )
      return -1;
    let nearest = -1,
      range = 8;
    this.cars.forEach((v, i) => {
      const d = distance(v, this.player);
      if (d >= range) return;
      // Only offer boarding on this side of a block.
      for (let n = 1; n < 5; n++)
        if (
          !onStreet(
            this.player.x + ((v.x - this.player.x) * n) / 5,
            this.player.z + ((v.z - this.player.z) * n) / 5,
          )
        )
          return;
      range = d;
      nearest = i;
    });
    return nearest;
  }
  board(id = this.parked()) {
    if (id < 0 || id !== this.parked()) return;
    const v = this.cars[id];
    this.stick = { x: 0, z: 0 };
    this.vehicle = id;
    this.player.x = v.x;
    this.player.z = v.z;
    this.driverHeading = this.yaw = v.angle;
    this.speed = this.busTravel = this.wheelAngle = this.slip = 0;
    this.drifting = false;
    this.skid = [];
    this.resetPedals();
    this.tell(types[v.kind] + " • Hold brake to reverse");
  }
  leave() {
    if (this.vehicle < 0) return;
    if (this.kind === 4 && this.player.z < -130.5) {
      this.tell("Pull up alongside the quay");
      return;
    }
    if (Math.abs(this.speed) > 0.5) {
      this.tell("Brake before leaving");
      return;
    }
    const a = this.player;
    for (const side of [1, -1]) {
      const x = a.x + Math.cos(this.driverHeading) * side * 2,
        z =
          this.kind === 4
            ? -126
            : a.z + Math.sin(this.driverHeading) * side * 2;
      if (!this.clear(x, z, false)) continue;
      this.vehicle = -1;
      this.wheelAngle = this.slip = 0;
      this.drifting = false;
      this.speed = 0;
      this.resetPedals();
      a.x = x;
      a.z = z;
      a.heading = this.driverHeading;
      return;
    }
    this.tell("No space to get out");
  }
  private clear(
    x: number,
    z: number,
    driving: boolean,
    angle = this.driverHeading,
  ) {
    const boat = driving && this.kind === 4;
    const body = driving
      ? hull({ x, z, angle, kind: this.kind, paint: 0 })
      : { x, z, w: 0.29, d: 0.29, angle: 0 };
    if (boat) {
      const breadth =
        Math.abs(Math.sin(angle)) * body.w + Math.abs(Math.cos(angle)) * body.d;
      if (z + breadth > -127 || z - breadth < -143 || Math.abs(x) > 130)
        return false;
    } else {
      for (const side of [-1, 1])
        for (const end of [-1, 1]) {
          const cx =
              x +
              side * body.w * Math.cos(angle) -
              end * body.d * Math.sin(angle),
            cz =
              z +
              side * body.w * Math.sin(angle) +
              end * body.d * Math.cos(angle);
          if (cz < -127 || !onStreet(cx, cz)) return false;
        }
    }
    for (let i = 0; i < this.cars.length; i++) {
      const v = this.cars[i];
      if (
        i !== this.vehicle &&
        Math.abs(v.x - x) < 7 &&
        Math.abs(v.z - z) < 7 &&
        intersects(body, hull(v))
      )
        return false;
    }
    for (const site of city) {
      if (Math.abs(x - site.x) > 10 || Math.abs(z - site.z) > 12) continue;
      const hit = (ox: number, oz: number, w: number, d: number) =>
        intersects(body, { x: site.x + ox, z: site.z + oz, w, d, angle: 0 });
      const bus = site.kind === 2 && !this.player.done.has(site.id);
      if (bus && hit(0, 1.53, 2.82, 1.25)) return false;
      if (
        site.kind !== 2 &&
        hit(
          0,
          3.65,
          site.kind === 4 ? 3.2 : site.kind === 6 ? 2.3 : 2.08,
          site.kind === 4 ? 1.82 : 1.28,
        )
      )
        return false;
      for (const side of [-1, 1])
        if (hit(side * 5.79, -4.5, 0.28, 0.27)) return false;
      if (
        (site.kind === 0 || !this.player.done.has(site.id)) &&
        ![2, 3, 4, 6].includes(site.kind) &&
        hit(-2.21, 3, 0.4, 0.45)
      )
        return false;
    }
    for (const p of this.pedestrians)
      if (Math.abs(p.x - x) < 4 && Math.abs(p.z - z) < 4 && intersects(body, p))
        return false;
    for (const other of this.actors)
      if (
        other !== this.player &&
        intersects(body, { x: other.x, z: other.z, w: 0.3, d: 0.3, angle: 0 })
      )
        return false;
    return true;
  }
  private drive(dt: number) {
    const a = this.player,
      k = this.kind;
    const top = [32, 28, 43, 23, 24][k],
      drive = [12, 10, 18, 8, 9][k];
    // Road wheel angle approaches the control input independently of speed.
    const target = -clamp(this.turn, -1, 1) * (k === 3 ? 0.54 : 0.62);
    this.wheelAngle += (target - this.wheelAngle) * (1 - Math.exp(-15 * dt));
    if (this.brake) {
      if (this.speed > 0) {
        this.reverseDelay = 0;
        this.speed = Math.max(0, this.speed - dt * (this.drifting ? 12 : 28));
      } else if (!this.gas && (this.reverseDelay += dt) > 0.32) {
        this.speed = Math.max(-9, this.speed - drive * 0.65 * dt);
      }
    } else {
      this.reverseDelay = 0;
      if (this.gas)
        this.speed = Math.min(
          top,
          this.speed +
            dt *
              (this.speed < 0
                ? 24
                : drive * (1 - 0.28 * (this.speed / top) ** 2)),
        );
      else
        this.speed =
          Math.sign(this.speed) *
          Math.max(
            0,
            Math.abs(this.speed) - dt * (3.6 + 0.004 * this.speed ** 2),
          );
    }
    // Bicycle steering: signed speed reverses the yaw direction when backing.
    // Braking hard under lock breaks rear traction; the nose turns faster
    // than the direction of travel until grip returns.
    this.drifting =
      k < 3 &&
      this.brake &&
      this.speed > (this.drifting ? 5 : 9) &&
      Math.abs(this.wheelAngle) > 0.19;
    const wheelbase = k === 3 ? 3.55 : 2.64;
    const rotation =
      clamp((this.speed * Math.tan(this.wheelAngle)) / wheelbase, -2.28, 2.28) *
      dt *
      (this.drifting ? 1.3 : 1);
    this.slip +=
      ((this.drifting ? -this.wheelAngle * 1.14 : 0) - this.slip) *
      (1 - Math.exp(-dt * (this.drifting ? 10 : 6)));
    const angle = this.driverHeading + rotation,
      ds = this.speed * dt;
    const dx = -Math.sin(angle + this.slip) * ds,
      dz = Math.cos(angle + this.slip) * ds;
    if (this.clear(a.x + dx, a.z + dz, true, angle)) {
      a.x += dx;
      a.z += dz;
      this.driverHeading = angle;
      // Only the driver's eye is attached to the steering direction.
      if (this.view === 2) this.yaw += rotation;
      this.busTravel += ds;
    } else {
      this.speed = 0;
      this.drifting = false;
      this.slip = 0;
    }
    if (this.vehicle >= 0)
      Object.assign(this.cars[this.vehicle], {
        x: a.x,
        z: a.z,
        angle: this.driverHeading,
      });
    if (
      this.drifting &&
      (!this.skid.length ||
        this.clock - this.skid[this.skid.length - 1].time > 0.035)
    ) {
      this.skid.push({
        x: a.x + Math.sin(angle) * 1.3,
        z: a.z - Math.cos(angle) * 1.3,
        angle,
        time: this.clock,
      });
      if (this.skid.length > 32) this.skid.shift();
    }
  }

  cleanMetres = 0;
  private trails = new Map<number, number>();
  private services = new Set<number>();
  get distinctServices() {
    return this.services.size;
  }
  partner(kind: number) {
    if (this.services.has(kind)) return;
    const pair = partnerships.find(([a, b]) => a === kind || b === kind);
    if (!pair) return;
    const other = pair[0] === kind ? pair[1] : pair[0];
    return { other, name: pair[2], ready: this.services.has(other) };
  }
  private communityBonus(kind: number) {
    const pair = this.partner(kind);
    if (!pair) return "";
    this.services.add(kind);
    const bonus = this.services.size % 3 === 0;
    if (bonus) this.wallet.coins += 6;
    if (pair.ready) this.wallet.funds += 50;
    if (bonus || pair.ready) this.save();
    return (
      (bonus ? "  •  +6 coins" : "") +
      (pair.ready ? "  •  " + pair.name + " +₦50,000" : "")
    );
  }
  wallet: Wallet;
  constructor(
    public mode: Mode,
    public state: string,
    roster: Candidate[],
    index: number,
    wallet: Wallet,
    public commit: (w: Wallet) => void,
  ) {
    this.race = mode === "Political Race";
    this.track = course(states.indexOf(state) + 1);
    this.actors = [roster[index], ...roster.filter((_, i) => i !== index)].map(
      (c, i) => contestant(c, i, this.race),
    );
    this.actors.forEach(
      (a, i) => (a.pace = [12.6, 12.7, 12.5, 12.1, 12.8, 12.3][i]),
    );
    this.player = this.actors[0];
    this.total = this.timer = state ? 100 : 145;
    this.wallet = { ...wallet };
  }
  save() {
    this.commit({ ...this.wallet });
  }
  buy(item: "funds" | "keys") {
    const cost = item === "funds" ? 30 : 20;
    if (this.wallet.coins < cost) {
      this.tell("Not enough coins");
      return false;
    }
    this.wallet.coins -= cost;
    this.wallet[item] += item === "funds" ? 500 : 1;
    this.save();
    this.tell(item === "funds" ? "₦500,000 added" : "Revival key added");
    return true;
  }
  tell(msg: string) {
    this.message = msg;
    this.messageTime = 1.65;
    this.ping++;
  }
  enter(p: Phase) {
    this.phase = p;
    this.stage = 0;
    this.stick.x = this.stick.z = 0;
  }
  ranks() {
    return [...this.actors].sort((a, b) =>
      this.race
        ? Number(a.dead) - Number(b.dead) ||
          (a.time || Infinity) - (b.time || Infinity) ||
          b.z - a.z ||
          a.id - b.id
        : b.points - a.points || a.id - b.id,
    );
  }
  practice() {
    if (this.phase !== "ready" || this.race) return;
    this.training = true;
    this.yaw = this.player.heading = Math.PI;
    this.player.z = -5.35;
    this.player.x = 3.85;
    this.start();
    this.tell("Try a car • Boats at the south quay");
  }
  start() {
    if (this.phase === "ready") {
      this.messageTime = 0;
      this.enter("play");
    }
  }
  swipe(dy: number) {
    const a = this.player;
    if (!this.race || this.phase !== "play" || a.stun || a.ride || a.lift)
      return;
    if (dy < 0 && !a.air) {
      a.air = 0.96;
      a.slide = 0;
    }
    if (dy > 0) {
      a.slide = 0.94;
      a.air = 0;
    }
  }
  shove() {
    if (this.punch || this.phase !== "play" || !this.race) return;
    const a = this.player;
    const b = this.actors.find(
      (b) =>
        b !== a &&
        !b.dead &&
        !b.time &&
        !b.immune &&
        !b.lift &&
        !b.ride &&
        distance(a, b) < 2.5,
    );
    if (!b) {
      this.tell("Move closer to a rival");
      return;
    }
    b.stun = 1.1;
    b.immune = 2.4;
    this.punch = 3;
    this.tell("Shoulder check!");
  }
  revive() {
    if (this.phase !== "out" || !this.wallet.keys) return;
    this.wallet.keys--;
    this.save();
    const a = this.player;
    a.dead = false;
    a.immune = 2.5;
    this.enter("play");
    this.tell("Back in the race!");
  }
  prize() {
    if (this.awarded) return;
    this.awarded = true;
    this.earned = [80, 40, 25, 15, 10, 5][this.ranks().indexOf(this.player)];
    this.wallet.coins += this.earned;
    this.save();
  }
  step(dt: number) {
    while (dt > 1e-7) {
      const delta = Math.min(dt, 1 / 60);
      this.tick(delta);
      dt -= delta;
    }
  }
  private tick(dt: number) {
    this.stage += dt;
    this.messageTime = Math.max(0, this.messageTime - dt);
    if (this.phase === "vote" && this.stage >= 5) {
      this.prize();
      this.enter("results");
      return;
    }
    if (this.phase === "convoy" && this.stage >= 14) {
      this.enter("oath");
      return;
    }
    if (this.phase !== "play") return;
    this.clock += dt;
    this.punch = Math.max(0, this.punch - dt);
    if (this.race) {
      for (const car of this.track.gates)
        if (car.speed) {
          car.z += car.speed * dt;
          if (car.z < -10) car.z += 1300;
          if (car.z > 1290) car.z -= 1300;
        }
      this.track.gates.sort((a, b) => a.z - b.z);
      for (const a of this.actors) {
        this.run(a, dt);
        if (this.phase !== "play") break;
      }
    } else {
      if (Math.floor(this.clock * 12) !== Math.floor((this.clock - dt) * 12)) {
        const next = streetPeople(this.clock);
        const player = this.driving
          ? hull({
              x: this.player.x,
              z: this.player.z,
              kind: this.kind,
              angle: this.driverHeading,
              paint: 0,
            })
          : { x: this.player.x, z: this.player.z, w: 0.3, d: 0.3, angle: 0 };
        this.pedestrians = next.map((p, i) => {
          if (intersects(player, p)) return this.pedestrians[i];
          if (
            this.cars.some(
              (v) =>
                Math.abs(v.x - p.x) < 4 &&
                Math.abs(v.z - p.z) < 4 &&
                intersects(hull(v), p),
            )
          )
            return this.pedestrians[i];
          return p;
        });
      }
      if (this.training) {
        this.walk(this.player, dt);
        return;
      }
      for (const a of this.actors) this.walk(a, dt);
      if (
        this.dismissed >= 0 &&
        distance(this.player, city[this.dismissed]) > 8
      )
        this.dismissed = -1;
      if (this.alighting && (this.alighting.left -= dt) <= 0)
        this.alighting = null;
      this.money = Math.max(0, this.money - dt);
      this.timer = Math.max(0, this.total - this.clock);
      if (!this.timer) this.enter("vote");
    }
  }
  private run(a: Actor, dt: number) {
    if (a.dead || a.time) return;
    // Hold altitude through the landing corridor when a gate or arch blocks it.
    if (
      a.lift > 0 &&
      a.lift <= 0.52 &&
      (archDistance(a.z) < 13 ||
        this.track.gates.some(
          (b) =>
            b.z > a.z - 4 &&
            b.z < a.z + 11 &&
            Math.abs(a.x - b.x) < b.w / 2 + 0.4,
        ))
    )
      a.lift = 0.54;
    const riding = a.ride > 0;
    for (const t of timers) a[t] = Math.max(0, a[t] - dt);
    if (riding && !a.ride) {
      a.immune = 0.66;
      a.departure = 1.1;
      a.busX = a.x - 1.52;
      a.busZ = a.z + 0.45;
    }
    if (
      a.ride &&
      this.track.gates.some(
        (t) =>
          t.kind >= 3 &&
          t.kind !== 5 &&
          Math.abs(t.x - (a.x - 1.52)) < 2.55 &&
          t.z > a.z &&
          t.z - a.z < 6.4,
      )
    ) {
      a.ride = 0;
      a.immune = 0.33;
      a.departure = 0;
    }
    if (a.departure > 0) {
      a.departure = Math.max(0, a.departure - dt);
      if (
        !this.track.gates.some(
          (t) =>
            t.kind >= 3 &&
            t.kind !== 5 &&
            Math.abs(t.x - a.busX) < 2.55 &&
            t.z > a.busZ &&
            t.z - a.busZ < 6,
        )
      )
        a.busZ += dt * 8;
    }
    if (a.stun) return;
    const me = a === this.player,
      progress = a.z / finish,
      v =
        (a.pace + progress * 3.2) *
        (me ? 1 : this.botFactor) *
        (a.ride ? 1.69 : a.lift ? 1.38 : a.boost ? 1.4 : 1);
    if (!me && !a.ride) {
      if (a.z < 3) a.dx = a.x;
      const next = this.track.gates.find(
        (g) =>
          g.z >= a.z && g.z - a.z < 18 && Math.abs(g.x - a.x) < g.w / 2 + 0.46,
      );
      if (next) {
        if (next.kind < 3 && next.z - a.z < v * 0.55 && !a.slide && !a.air) {
          if (next.kind === 2) a.slide = 0.9;
          else a.air = 0.96;
        } else if (next.kind >= 3)
          a.dx = clamp(next.x + (a.x > next.x ? 2.5 : -2.5), -5.2, 5.2);
      } else if (Math.abs(Math.sin(this.clock * 1.6 + a.id)) < 0.025)
        a.dx = 4.6 * Math.cos(a.id * 7 + this.clock * 0.32);
      if (!a.shield && a.z < 1) a.shield = 1;
      if (!a.traffic && a.z > 180 * a.id) {
        a.boost = 3.4;
        a.traffic = 1;
      }
      if (
        distance(a, this.player) < 0.88 &&
        this.clock > 3 &&
        !this.player.immune &&
        !this.player.ride &&
        !this.player.lift &&
        !this.player.air &&
        !this.player.slide &&
        a.z >= this.player.z
      ) {
        this.player.stun = 0.65;
        this.player.immune = 3.5;
        this.tell(a.name.split(" ")[0] + " bumped you!");
      }
    }
    const old = a.x;
    if (a.ride && me) {
      const target = clamp(this.steer, -1.03, 4.07);
      a.x += clamp(target - a.x, -dt * 6, dt * 6);
    }
    if (!a.ride)
      a.x += clamp((me ? this.steer : a.dx) - a.x, -dt * 11, dt * 11);
    a.heading = ((a.x - old) / dt) * 0.037;
    a.z += dt * v;
    if (me) {
      this.cleanMetres += dt * v;
      if (this.cleanMetres >= 200) {
        this.cleanMetres -= 200;
        this.wallet.coins += 5;
        this.save();
        this.tell("Clean 200 m  •  +5 coins");
      }
    }
    a.run += dt * v * 0.99;
    if (a.z >= finish) {
      a.time = this.clock;
      a.z = finish;
      if (me) {
        this.prize();
        this.enter("results");
      }
      return;
    }
    if (me)
      for (const b of this.track.items) {
        if (
          b.taken ||
          Math.abs(a.z - b.z) > 1.2 ||
          Math.abs(b.x - a.x) > (a.magnet ? 12 : 1.08)
        )
          continue;
        b.taken = true;
        if (b.kind === -1) {
          this.wallet.coins++;
          if (b.trail !== undefined) {
            const count = (this.trails.get(b.trail) ?? 0) + 1;
            this.trails.set(b.trail, count);
            if (count === 4) {
              this.wallet.coins += 2;
              this.tell("Full trail  •  +2 coins");
            }
          }
          this.save();
          continue;
        }
        if (b.kind === 0) a.shield = 1;
        if (b.kind === 1) a.boost = 5;
        if (b.kind === 2 && !a.lift && !a.ride) {
          a.lift = 8;
          a.air = a.slide = 0;
        }
        if (b.kind === 3) a.magnet = 10;
        this.tell(bonuses[b.kind] + "!");
      }
    if (a.lift || a.immune || a.ride) return;
    for (const g of this.track.gates) {
      if (
        Math.abs(a.z - g.z) > (g.kind >= 3 ? (g.kind === 3 ? 2.15 : 2.9) : 0.55)
      )
        continue;
      if (g.kind === 5 && Math.abs(a.x - g.x) < 2.25) {
        a.ride = 2.75;
        a.x = g.x + 1.52;
        a.slide = a.air = 0;
        if (me) {
          this.steer = a.x;
          this.tell("Owa! Hold the door");
        }
        return;
      }
      if (Math.abs(g.x - a.x) > g.w / 2 + 0.21) continue;
      if (
        (g.kind === 0 && heightOf(a) > 0.58) ||
        (g.kind === 1 && heightOf(a) > 1.42) ||
        (g.kind === 2 && a.slide > 0)
      )
        continue;
      if (me) this.cleanMetres = 0;
      if (a.shield) {
        a.shield = 0;
        a.immune = 2;
        if (me) this.tell("Street Guard saved you!");
        return;
      }
      a.dead = true;
      if (me) {
        this.enter("out");
        this.tell("Hit " + (g.variant ?? obstacleNames[g.kind]));
      }
      return;
    }
  }
  skipOffer() {
    if (
      this.phase !== "play" ||
      this.race ||
      this.player.task >= 0 ||
      this.passenger >= 0
    )
      return;
    const site = this.nearby();
    if (!site) return;
    this.dismissed = site.id;
    if (this.waypoint === site.id) this.nextSite();
  }
  navigate(id: number) {
    if (!city[id] || this.passenger >= 0 || this.player.done.has(id)) return;
    this.waypoint = id;
    if (id === this.dismissed) this.dismissed = -1;
  }
  nearby() {
    if (this.training || this.vehicle >= 0) return undefined;
    return city.find(
      (s) =>
        s.id !== this.dismissed &&
        !this.player.done.has(s.id) &&
        distance(s, this.player) < 5.8,
    );
  }
  focus() {
    if (this.passenger >= 0) return city[this.passenger];
    return this.nearby() || city[this.waypoint];
  }
  act() {
    const a = this.player;
    if (this.vehicle >= 0 || this.race || this.phase !== "play" || a.task >= 0)
      return;
    if (this.passenger >= 0) {
      const end = city[this.passenger];
      if (distance(a, end) > 6) {
        this.tell("Drive to the blue stop");
        return;
      }
      this.alighting = { x: a.x, z: a.z, angle: this.driverHeading, left: 2.5 };
      this.passenger = -1;
      this.speed = this.wheelAngle = this.slip = 0;
      this.resetPedals();
      this.yaw = 0;
      a.points += 44;
      this.tell("Free ride complete  +44" + this.communityBonus(2));
      this.nextSite();
      return;
    }
    const s = this.nearby();
    if (!s) {
      this.tell("Move closer to a stop");
      return;
    }
    const job = jobs[s.kind];
    if (job[2] > this.wallet.funds) {
      this.tell("Need more funds • tap Wallet");
      return;
    }
    this.wallet.funds -= job[2];
    if (job[2]) this.save();
    a.task = s.id;
    this.actionTime = a.wait = job[4];
    if (s.kind === 1) {
      this.money = 1.7;
      this.gift = s;
    }
  }
  nextSite() {
    const near = city
      .filter((s) => s.id !== this.dismissed && !this.player.done.has(s.id))
      .sort(
        (p, q) =>
          distance(this.player, p) - distance(this.player, q) || p.id - q.id,
      );
    this.waypoint = near[0]?.id ?? this.waypoint;
  }
  private walk(a: Actor, dt: number) {
    const me = a === this.player;
    if (me && this.driving) {
      this.drive(dt);
      return;
    }
    if (a.wait > 0) {
      if (me) {
        const s = city[a.task],
          dx = s.x - a.x,
          dz = s.z + (s.kind === 2 ? -0.24 : s.kind === 0 ? 2.01 : 1.38) - a.z;
        const f = Math.min(1, (dt * 9) / Math.max(0.01, Math.hypot(dx, dz)));
        if (this.clear(a.x + dx * f, a.z + dz * f, false)) {
          a.x += dx * f;
          a.z += dz * f;
        }
        a.heading = 0;
      }
      a.wait -= dt;
      if (a.wait <= 0) {
        const s = city[a.task],
          job = jobs[s.kind];
        a.done.add(a.task);
        a.task = -1;
        if (me && s.kind === 2) {
          this.driverHeading = s.x > 0 ? Math.PI / 2 : -Math.PI / 2;
          a.x = s.x;
          a.z = s.z - 0.24;
          this.speed = 0;
          this.yaw = this.driverHeading;
          this.resetPedals();
          this.stick = { x: 0, z: 0 };
          this.busTravel = 0;
          this.passenger = s.id + (s.x > 0 ? -2 : 2);
          this.tell("Drive two blocks to the blue stop");
        } else {
          a.points += job[3];
          if (me) {
            this.tell(job[1] + "  +" + job[3] + this.communityBonus(s.kind));
            this.nextSite();
          }
        }
      }
      return;
    }
    const cos = Math.cos(this.yaw),
      sin = Math.sin(this.yaw);
    let x = this.stick.x * cos - this.stick.z * sin,
      z = this.stick.z * cos + this.stick.x * sin;
    if (!me) {
      if (a.task < 0) {
        const dest = city
          .filter((s) => !a.done.has(s.id))
          .sort(
            (p, q) =>
              distance(a, p) - distance(a, q) ||
              ((p.id * 7 + a.id * 11) % 17) - ((q.id * 7 + a.id * 11) % 17),
          )[0];
        if (!dest) return;
        a.task = dest.id;
      }
      const s = city[a.task];
      x = s.x - a.x;
      z = s.z - a.z;
      if (Math.abs(x) < 0.3 && Math.abs(z) < 0.3) {
        a.wait =
          (jobs[s.kind][4] + 4.3 + a.id * 0.44 + (s.kind === 2 ? 5 : 0)) /
          this.botFactor;
        return;
      }
      if (Math.abs(x) > 0.3) {
        z = 0;
        x = Math.sign(x);
      } else {
        x = 0;
        z = Math.sign(z);
      }
    }
    const stride = me
      ? 8.4 * dt
      : Math.min(6.7 * this.botFactor * dt, distance(a, city[a.task]));
    const nx = a.x + stride * x,
      nz = a.z + stride * z;
    if (me) {
      if (this.clear(nx, nz, false)) {
        a.x = nx;
        a.z = nz;
      } else if (this.clear(nx, a.z, false)) a.x = nx;
      else if (this.clear(a.x, nz, false)) a.z = nz;
    } else {
      const blocked = this.driving
        ? hull({
            x: this.player.x,
            z: this.player.z,
            kind: this.kind,
            angle: this.driverHeading,
            paint: 0,
          })
        : { x: this.player.x, z: this.player.z, w: 0.31, d: 0.31, angle: 0 };
      const free = (px: number, pz: number) =>
        !intersects(blocked, { x: px, z: pz, w: 0.3, d: 0.3, angle: 0 }) &&
        !this.actors.some(
          (b) => b !== a && Math.hypot(px - b.x, pz - b.z) < 0.6,
        );
      if (free(nx, nz)) {
        a.x = nx;
        a.z = nz;
      } else if (distance(a, city[a.task]) < 1.4) {
        a.wait = jobs[city[a.task].kind][4] + 4;
      } else if (free(a.x - z * stride, a.z + x * stride)) {
        a.x -= z * stride;
        a.z += x * stride;
      }
    }
    if (x || z) {
      const diff = Math.atan2(-x, z) - a.heading;
      a.heading +=
        Math.atan2(Math.sin(diff), Math.cos(diff)) * (1 - Math.exp(-dt * 14));
      a.run += dt * 10 * Math.min(1, Math.hypot(x, z));
    }
  }
}
