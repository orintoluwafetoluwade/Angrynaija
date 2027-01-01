import {
  Round,
  city,
  course,
  states,
  slate,
  jobs,
  onStreet,
  heightOf,
  finish,
  Mode,
} from "./src/election/model";
function check(ok: boolean, message: string) {
  if (!ok) throw new Error(message);
}
function start(mode: Mode = "Political Race", state = "", coins = 60) {
  const g = new Round(
    mode,
    state,
    slate(state),
    0,
    { funds: 500, coins, keys: 0 },
    () => {},
  );
  g.start();
  return g;
}
check(new Set(states).size === 36, "36 governor races");
const lists = new Set<string>();
for (const region of ["", ...states]) {
  const roster = slate(region);
  const size = region ? 4 : 6;
  check(
    roster.length === size && new Set(roster.map((c) => c.name)).size === size,
    "Roster " + region,
  );
  const custom = { ...roster[0], name: "My shooter" };
  check(slate(region, custom)[size - 1] === custom, "Custom slot");
  for (const mode of ["Political Race", "Campaign"] as const)
    for (let i = 0; i < size; i++) {
      const r = new Round(
        mode,
        region,
        roster,
        i,
        { funds: 500, coins: 0, keys: 0 },
        () => {},
      );
      r.start();
      r.step(0.1);
      check(
        r.player.name === roster[i].name && r.ranks().length === size,
        "Selection " + region,
      );
    }
  lists.add(roster.map((c) => c.name).join(","));
  const c = course(states.indexOf(region) + 1);
  check(
    c.gates.length > 30 && c.gates.every((v) => v.z > 0 && v.z < finish),
    "bounds",
  );
  check(new Set(c.items.map((b) => b.kind)).size === 5, "all pickups");
}
check(lists.size === 37, "distinct slates");
function approach(kind: number) {
  const g = start();
  g.track = { items: [], gates: [{ x: 0, z: 6, kind, w: 3 }] };
  return g;
}
for (const kind of [0, 1, 2, 3, 4]) {
  const g = approach(kind);
  g.step(0.7);
  check(g.phase === "out", "Fatal hit " + kind);
  g.revive();
  check(g.phase === "out", "Revival needs key");
  g.buy("keys");
  g.revive();
  g.step(0.75);
  check(
    g.wallet.coins === 40 && !g.wallet.keys && g.phase === "play",
    "Revive once",
  );
  const safe = approach(kind);
  safe.player.shield = 1;
  safe.step(0.9);
  check(!safe.player.dead && !safe.player.shield, "Guard consumed once");
}
for (const k of [0, 1, 2]) {
  const g = approach(k);
  g.swipe(k === 2 ? 1 : -1);
  g.step(0.8);
  check(g.phase === "play", "Clear gate " + k);
}
const ride = approach(5);
ride.step(0.42);
check(
  ride.player.ride > 0 && heightOf(ride.player) < 0.6,
  "Grab door at street level",
);
ride.step(3);
check(!ride.player.ride, "Leave the bus");
const turn = approach(4);
turn.steer = 3.218;
turn.step(1);
check(turn.player.x === 3.218 && !turn.player.dead, "Free steering");
const broke = start("Political Race", "", 0);
check(
  !broke.buy("keys") && !broke.buy("funds") && broke.wallet.coins === 0,
  "Reject unpaid items",
);
const race = start();
race.shove();
check(
  race.actors.some((b) => b.stun > 0),
  "Bump another runner",
);
while (race.phase === "play" && race.clock < 120) {
  const a = race.player,
    next = race.track.gates.find((b) => b.z >= a.z - 1.7);
  if (next) {
    if (next.kind === 5) race.steer = next.x;
    else if (next.kind < 3) {
      if (next.z - a.z < 7 && !a.slide && !a.air)
        race.swipe(next.kind === 2 ? 1 : -1);
    } else if (Math.abs(a.x - next.x) < 1.9)
      race.steer = next.x >= 0 ? next.x - 2.1 : next.x + 2.1;
  }
  race.step(0.1);
}
check(race.phase === "results" && race.player.z === 1200, "Finite race");
const balance = race.wallet.coins;
race.step(2);
race.prize();
check(balance === race.wallet.coins, "No duplicate win reward");
check(
  new Set(city.map((s) => s.x + "," + s.z)).size === 49 &&
    new Set(city.map((s) => s.kind)).size === jobs.length,
  "City sites",
);
check(
  !onStreet(132, 0) && !onStreet(14, 12) && onStreet(0, 130),
  "Finite traversable roads",
);
for (const office of ["Lagos", ""]) {
  const g = start("Campaign", office);
  check(
    g.buy("funds") && g.wallet.funds === 1000 && g.wallet.coins === 30,
    "Wallet exchange",
  );
  check(g.buy("funds") && g.wallet.funds === 1500, "second top up");
  function visit(id: number) {
    const target = city[id],
      a = g.player;
    // Drive the straight bus route with the pedals. Approach each kiosk
    // from the clear side of the junction, skirting solid stalls.
    if (g.passenger === id) {
      g.gas = true;
      for (let i = 0; i < 250 && Math.abs(target.x - a.x) > 4; i++)
        g.step(0.04);
      g.gas = false;
    } else {
      const walkTo = (x: number, z: number) => {
        for (let i = 0; i < 190; i++) {
          const dx = x - a.x,
            dz = z - a.z,
            r = Math.hypot(dx, dz);
          if (r < 0.23) break;
          g.stick = { x: dx / r, z: dz / r };
          g.step(0.04);
        }
      };
      if (Math.abs(a.z - target.z) > 10) {
        const side = target.x - 3.76;
        walkTo(side, a.z);
        walkTo(side, a.z + Math.sign(target.z - a.z) * 7);
        walkTo(
          target.x,
          Math.round(a.z / 40) * 40 + Math.sign(target.z - a.z) * 10,
        );
        walkTo(target.x, target.z - Math.sign(target.z - a.z) * 10);
        walkTo(side, target.z - Math.sign(target.z - a.z) * 7);
        walkTo(side, target.z);
      }
      walkTo(target.x, target.z);
    }
    g.stick = { x: 0, z: 0 };
    if (g.passenger === id) g.act();
    check(
      g.nearby()?.id === id,
      "Reach " +
        id +
        " at " +
        a.x +
        "," +
        a.z +
        " t=" +
        g.clock +
        " speed=" +
        g.speed,
    );
    g.act();
    g.step(jobs[target.kind][4] + 0.1);
    check(a.done.has(id), "Serve " + id);
    const score = a.points;
    g.act();
    check(score === a.points, "No duplicate score");
  }
  for (const id of [24, 23, 25, 32, 31, 30, 29, 22, 15, 16, 17, 10]) visit(id);
  g.step(g.timer + 0.1);
  check(g.phase === "vote" && g.actors.every((b) => b.points > 0), "Bots play");
  g.step(4.7);
  check(g.phase === "vote", "Vote duration");
  g.step(0.35);
  check(
    g.phase === "results" && g.ranks()[0] === g.player,
    "Campaign is winnable",
  );
  console.log(
    office || "President",
    g.ranks().map((b) => b.points),
  );
  g.enter("convoy");
  g.step(14.1);
  check(g.phase === "oath", "Swearing in");
}
// Passing a stop cannot debit the wallet or commit to a task, even if
// the action key is pressed again before leaving the intersection.
const optional = start("Campaign", "Lagos");
check(optional.nearby()?.id === 24, "Initial invitation");
optional.skipOffer();
optional.act();
optional.step(0.5);
check(
  !optional.nearby() &&
    optional.player.task === -1 &&
    optional.player.done.size === 0 &&
    optional.wallet.funds === 500 &&
    optional.player.points === 0,
  "Skip untouched",
);
optional.stick.z = -1;
optional.step(1);
optional.stick.z = 1;
optional.step(1);
optional.stick.z = 0;
check(optional.nearby()?.id === 24, "Come back after leaving");
optional.skipOffer();
optional.navigate(24);
check(optional.nearby()?.id === 24, "Map can reopen a skipped offer");
optional.stick.x = 1;
optional.step(1);
check(!optional.nearby() && optional.player.task === -1, "Walk past");
function visitSite(g: Round, id: number) {
  const s = city[id];
  g.player.x = s.x;
  g.player.z = s.z;
  g.act();
  g.step(jobs[s.kind][4] + 0.03);
}
check(jobs.length === 24, "Full community programme");
for (let k = 0; k < jobs.length; k++) {
  const sites = city.filter((s) => s.kind === k);
  check(sites.length >= 2, "Distributed services " + k);
  const g = start("Campaign", "Lagos");
  const partner = g.partner(k)!;
  check(
    g.partner(partner.other)?.other === k && !partner.ready,
    "Partner works either way",
  );
  const balance = g.wallet.funds;
  visitSite(g, sites[0].id);
  if (k === 2) {
    check(
      g.passenger === 25 && !g.player.points,
      "Boarding does not pay before arrival",
    );
    g.act();
    check(!g.player.points, "Early drop off denied");
    g.player.x = city[25].x;
    g.act();
    check(
      !!g.alighting && g.player.points === 44 && g.passenger === -1,
      "Disembark",
    );
    g.step(2.7);
    check(!g.alighting, "Departed");
  }
  check(
    g.player.points === jobs[k][3] && g.wallet.funds === balance - jobs[k][2],
    "Exact cost and points " + k,
  );
  check(g.partner(partner.other)?.ready === true, "Partnership unlocked");
}
const pairs = start("Campaign", "Lagos");
visitSite(pairs, 31);
visitSite(pairs, 20);
check(pairs.wallet.funds === 300, "Clean water grant");
visitSite(pairs, 3);
check(
  pairs.wallet.funds === 300 && pairs.wallet.coins === 60,
  "Repeated service is not a new type",
);
visitSite(pairs, 16);
check(pairs.wallet.coins === 66, "Three distinct services bonus");
const short = start("Campaign", "Lagos");
short.wallet.funds = 0;
visitSite(short, 31);
check(
  short.player.done.size === 0 && !short.player.points && short.player.task < 0,
  "No purchase on insufficient funds",
);
const trail = start();
trail.track.gates = [];
trail.track.items = trail.track.items.filter((b) => b.trail === 0);
trail.step(2.1);
check(trail.wallet.coins === 66, "Full trail");
trail.step(14.1);
check(
  trail.wallet.coins === 71 && trail.cleanMetres < 10,
  "Clean distance bonus",
);
const partial = start();
partial.track.gates = [];
partial.track.items = partial.track.items.filter((b) => b.trail === 0).slice(1);
partial.step(2);
check(partial.wallet.coins === 63, "Missing a coin breaks the trail");
const bump = approach(3);
bump.player.shield = 1;
bump.cleanMetres = 170;
bump.step(0.6);
check(bump.cleanMetres < 10, "Shield hit resets streak");
for (const region of ["", ...states]) {
  const route = course(states.indexOf(region) + 1);
  check(
    new Set(route.gates.flatMap((b) => (b.variant ? [b.variant] : []))).size ===
      4,
    "Added hazards " + region,
  );
}

const idle = start("Campaign", "Lagos");
idle.step(105.2);
check(idle.ranks()[0] !== idle.player, "Idle player loses");

let previous = -Infinity;
for (let i = 0; i < 5; i++) {
  const run = start();
  run.intensity = i;
  run.step(0.55);
  check(run.actors[1].z > previous, "Bot speed rises with difficulty");
  previous = run.actors[1].z;
}
const orbit = start("Campaign");
orbit.yaw = Math.PI / 2;
orbit.stick.z = 1;
orbit.step(0.25);
check(
  orbit.player.x < -1 && Math.abs(orbit.player.z + 3) < 0.01,
  "Camera-relative joystick",
);
const flight = start();
flight.player.z = 218;
flight.player.lift = 0.51;
flight.step(0.1);
check(heightOf(flight.player) > 7, "No landing through an overhead sign");
const bend = start("Campaign");
bend.player.x = 3.85;
bend.player.z = -2.4;
check(
  bend.cars[bend.parked()]?.kind === 0,
  "Offer Drive before reaching the sedan",
);
bend.board();
bend.gas = true;
bend.step(0.92);
bend.turn = 1;
bend.step(0.12);
check(
  bend.speed > 10 &&
    bend.wheelAngle < -0.35 &&
    bend.driverHeading < 0 &&
    bend.yaw === 0,
  "Steer under power without rotating camera",
);
bend.brake = true;
bend.step(0.08);
check(
  bend.drifting && bend.skid.length > 0,
  "Drift under hard braking in a fast corner",
);
bend.gas = false;
bend.step(1.15);
const angle = bend.driverHeading;
bend.step(0.17);
check(
  !bend.drifting && bend.speed < 0 && bend.driverHeading > angle,
  "Reverse steers in the opposite direction",
);
const drive = start("Campaign");
drive.player.x = 3.85;
drive.player.z = -5.35;
drive.board();
check(drive.driving && drive.kind === 0, "Board nearby sedan");
drive.gas = true;
drive.step(0.85);
check(drive.speed > 7 && drive.player.z > -6, "Accelerate");
drive.brake = true;
drive.gas = false;
drive.step(0.42);
check(drive.speed === 0, "Brake to a stop before reversing");
drive.step(0.65);
check(drive.speed < 0, "Hold brake to reverse");
drive.brake = false;
drive.step(1.6);
drive.leave();
check(!drive.driving, "Exit while stopped");
const walking = start("Campaign");
walking.stick.z = 1;
walking.step(1.6);
check(walking.player.z < 2.4 && walking.player.z > 1.9, "Solid market counter");
const angled = start("Campaign");
angled.stick = { x: 0.361, z: -0.79 };
angled.step(0.55);
check(
  Math.abs(angled.player.heading - Math.atan2(-0.361, -0.79)) < 0.01,
  "Analog heading",
);
const steering = approach(5);
steering.step(0.4);
steering.steer = 3.5;
steering.step(0.3);
check(steering.player.x > 2.5, "Steer during danfo ride");
const fleetTest = start("Campaign");
check(
  new Set(fleetTest.cars.map((v) => v.kind)).size === 5,
  "Full vehicle lineup",
);
const harbour = fleetTest.cars.find((v) => v.kind === 4)!;
fleetTest.player.x = harbour.x;
fleetTest.player.z = -126;
const atDock = harbour.x;
fleetTest.board();
fleetTest.gas = true;
fleetTest.step(0.4);
check(
  fleetTest.kind === 4 &&
    fleetTest.player.x < atDock - 0.3 &&
    fleetTest.speed > 0,
  "Drive a boat",
);
const hazards = start();
const speeds = hazards.track.gates.map((t) => t.speed ?? 0);
check(
  speeds.some((n) => n < 0) && speeds.some((n) => n > 0),
  "Traffic both ways",
);

const impact = start("Campaign");
impact.player.x = 3.85;
impact.player.z = -5.35;
impact.board();
impact.cars.push({ x: 3.85, z: 0, kind: 0, angle: 0, paint: 0 });
impact.gas = true;
impact.step(1.8);
check(
  impact.player.z < -4.4 && impact.speed === 0,
  "Vehicle bodies cannot overlap",
);
const traffic = approach(3);
traffic.track.gates[0].speed = -7;
traffic.step(0.28);
check(traffic.phase === "out", "Head-on traffic hit");
console.log("Election checks passed");
