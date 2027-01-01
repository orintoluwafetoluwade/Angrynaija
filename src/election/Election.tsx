import { Wallet as CoinBalance } from "../game/Wallet";
import { useContact } from "./Touch";
import { Driving } from "./Driving";
import { types } from "./mobility";
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  useWindowDimensions,
  PanResponder,
  AppState,
  Platform,
  Image,
} from "react-native";
import { GLView, ExpoWebGLRenderingContext } from "expo-gl";
import { Tap, letter, button, mint, gold, lilac, blue, pink, ink } from "../ui";
import { Entrance } from "../Arcade";
import { Pop, Shower } from "../game/Party";
import { line, panel, veil } from "../game/Hub";
import { Avatar } from "../game/Builder";
import { Record } from "../game/Record";
import type { Options } from "../game/festival";
import {
  Round,
  difficulties,
  states,
  Mode,
  Wallet,
  Candidate,
  slate,
  area,
  city,
  distance,
  clamp,
  sectorsAt,
  obstacleNames,
  finish,
  jobs,
} from "./model";
import { stageScene } from "./scene";
const dark = "#092941",
  ice = "#ecfff8",
  emerald = "#005c48";
const accents = [mint, pink, blue, gold, lilac, "#ff996b"];
type Props = {
  trainingMusic: () => void;
  mode: Mode;
  wallet: Wallet;
  save: (w: Wallet) => void;
  custom?: Candidate;
  home: () => void;
  settings: () => void;
  blocking: boolean;
  options: Options;
  sound: (type: "tap" | "clear" | "bump") => void;
};
const centre = {
  flex: 1,
  justifyContent: "center" as const,
  alignItems: "center" as const,
  gap: 10,
};
const pill = {
  backgroundColor: dark,
  borderRadius: 22,
  paddingVertical: 7,
  paddingHorizontal: 13,
};
function Chip({
  value,
  color = "white",
  size = 14,
}: {
  value: string;
  color?: string;
  size?: number;
}) {
  return (
    <View style={pill}>
      <Text style={letter(size, color)}>{value}</Text>
    </View>
  );
}
export default function Election(props: Props) {
  const [office, setOffice] = useState<string | null>(null),
    [selecting, select] = useState(false),
    [choice, pick] = useState(0),
    [personal, toggle] = useState(false);
  const [difficulty, difficultySet] = useState(2);
  const [round, set] = useState<Round>(),
    [serial, reload] = useState(0);
  const roster = slate(office ?? "", personal ? props.custom : undefined);
  const { width: w, height: h } = useWindowDimensions();
  function launch() {
    const wallet = round?.wallet || props.wallet;
    set(
      Object.assign(
        new Round(props.mode, office ?? "", roster, choice, wallet, props.save),
        { intensity: difficulty },
      ),
    );
    reload((i) => i + 1);
  }
  const race = props.mode === "Political Race";
  if (round)
    return (
      <Play
        key={serial}
        {...props}
        g={round}
        changeDifficulty={difficultySet}
        again={launch}
        leave={() => set(undefined)}
      />
    );
  const back = () => {
    if (office !== null) {
      setOffice(null);
      pick(0);
      toggle(false);
      select(!!office);
    } else if (selecting) select(false);
    else props.home();
  };
  const small = h < 375 || w < 720;
  return (
    <View style={{ flex: 1, paddingHorizontal: 14, paddingVertical: 7 }}>
      <View style={{ ...line, justifyContent: "space-between" }}>
        <View style={line}>
          {button("‹ Back", back, "white", 15)}
          {(office !== null || selecting) &&
            button("Home", props.home, mint, 13)}
        </View>
        <Text style={letter(small ? 23 : 29, "white")}>{props.mode}</Text>
        <CoinBalance small={small} />
      </View>
      {office === null && !selecting ? (
        <Entrance>
          <View style={centre}>
            <Text style={letter(small ? 27 : 37, "white")}>
              Which office will you run for?
            </Text>
            <Text style={letter(15, ice)}>
              {race
                ? "6 presidential or 4 state contenders  •  1,200 m through Lagos  •  One finish line"
                : "6 presidential or 4 state contenders  •  49 neighbourhood stops  •  One election"}
            </Text>
            <View style={{ ...line, gap: 14 }}>
              {["President", "Governor"].map((title, i) => (
                <Tap
                  key={title}
                  onPress={() => (i ? select(true) : setOffice(""))}
                  style={{
                    width: Math.min(303, w * 0.422),
                    height: Math.min(178, h * 0.43),
                    backgroundColor: i ? blue : gold,
                    borderRadius: 28,
                    borderBottomWidth: 6,
                    borderColor: "#0002",
                    justifyContent: "center",
                  }}
                >
                  <Image
                    source={
                      i
                        ? require("../../assets/ui/levels.png")
                        : require("../../assets/ui/cup.png")
                    }
                    style={{ width: small ? 40 : 61, height: small ? 40 : 61 }}
                  />
                  <Text style={letter(small ? 24 : 30, dark)}>{title}</Text>
                  <Text style={letter(14, dark)}>
                    {i ? "Choose a state" : "National ticket"}
                    {race ? "" : i ? "  •  100s" : "  •  145s"}
                  </Text>
                </Tap>
              ))}
            </View>
            <Text style={letter(13, ice)}>
              Fictional candidates • All events take place in Lagos
            </Text>
          </View>
        </Entrance>
      ) : office === null ? (
        <Entrance>
          <Text style={letter(23, "white")}>Choose your state</Text>
          <ScrollView
            contentContainerStyle={{
              ...line,
              flexWrap: "wrap",
              paddingVertical: 8,
            }}
          >
            {states.map((s, i) => (
              <Tap
                key={s}
                onPress={() => {
                  setOffice(s);
                  select(false);
                  pick(0);
                }}
                style={{
                  width: w * 0.149,
                  height: 48,
                  justifyContent: "center",
                  borderRadius: 18,
                  backgroundColor: accents[(i + Math.floor(i / 6) * 2) % 6],
                }}
              >
                <Text style={letter(small ? 11 : 14)}>{s}</Text>
              </Tap>
            ))}
          </ScrollView>
        </Entrance>
      ) : (
        <Entrance>
          <View style={centre}>
            <Text style={letter(small ? 21 : 26, "white")}>
              {office ? office + " Governor" : "President"} • Pick your
              candidate
            </Text>
            <View style={{ ...line, gap: Math.max(7, w * 0.023) }}>
              <View
                style={{
                  backgroundColor: ice,
                  width: w * 0.29,
                  alignItems: "center",
                  padding: 8,
                  borderRadius: 25,
                  gap: 4,
                }}
              >
                <Avatar
                  size={Math.min(w * 0.24, h * 0.39)}
                  look={roster[choice].look}
                />
                <Text
                  numberOfLines={2}
                  adjustsFontSizeToFit
                  style={letter(small ? 14 : 17)}
                >
                  {roster[choice].name}
                </Text>
              </View>
              <View style={{ gap: 8 }}>
                {Array.from({ length: roster.length / 2 }, (_, i) => [
                  i * 2,
                  i * 2 + 1,
                ]).map((pair, i) => (
                  <View key={i} style={line}>
                    {pair.map((n) => (
                      <Tap
                        key={n}
                        onPress={() => pick(n)}
                        style={{
                          borderRadius: 19,
                          backgroundColor: choice === n ? gold : ice,
                          borderWidth: 3,
                          borderColor: choice === n ? dark : "#ffffff00",
                          justifyContent: "center",
                          width: Math.min(w * 0.27, 220),
                          height: small ? 49 : 60,
                        }}
                      >
                        <View style={line}>
                          <View
                            style={{
                              width: 18,
                              height: 18,
                              backgroundColor: roster[n].look.shirt,
                              borderRadius: 10,
                            }}
                          />
                          <Text
                            numberOfLines={2}
                            adjustsFontSizeToFit
                            style={{
                              ...letter(small ? 12 : 15, dark),
                              flexShrink: 1,
                            }}
                          >
                            {roster[n].name}
                          </Text>
                        </View>
                      </Tap>
                    ))}
                  </View>
                ))}
              </View>
            </View>
            <View style={line}>
              {props.custom &&
                button(
                  personal ? "Restore roster" : "Use my shooter",
                  () => {
                    toggle(!personal);
                    pick(roster.length - 1);
                  },
                  lilac,
                  14,
                )}
              {button(race ? "Enter race" : "Start campaign", launch, gold, 18)}
            </View>
          </View>
        </Entrance>
      )}
    </View>
  );
}
function MapGrid({
  g,
  big,
  close,
}: {
  g: Round;
  big: boolean;
  close: () => void;
}) {
  const { height: h, width: w } = useWindowDimensions();
  const u = big ? Math.min(48, Math.max(34, (h - 77) / 7), w * 0.084) : 14;
  return (
    <View
      style={{
        width: u * 7,
        height: u * 7,
        borderRadius: 15,
        backgroundColor: "#113451",
        overflow: "hidden",
      }}
    >
      {Array.from({ length: 7 }, (_, i) => (
        <React.Fragment key={i}>
          <View
            style={{
              position: "absolute",
              left: (i + 0.5) * u - 1,
              width: 2,
              top: 0,
              bottom: 0,
              backgroundColor: "#51748a",
            }}
          />
          <View
            style={{
              position: "absolute",
              top: (i + 0.5) * u - 1,
              height: 2,
              left: 0,
              right: 0,
              backgroundColor: "#51748a",
            }}
          />
        </React.Fragment>
      ))}
      {city.map((s) => {
        const focus =
          g.passenger >= 0 ? g.passenger === s.id : g.waypoint === s.id;
        const done = g.player.done.has(s.id),
          d = big ? u - 4 : focus ? 9 : 5;
        const style = {
          position: "absolute" as const,
          left: (s.x / 40 + 3.5) * u - d / 2,
          top: (3.5 - s.z / 40) * u - d / 2,
          width: d,
          height: d,
          borderRadius: d / 2,
          backgroundColor: focus
            ? blue
            : done
              ? "#447567"
              : jobs[s.kind][2]
                ? gold
                : mint,
          justifyContent: "center" as const,
        };
        return big ? (
          <Tap
            key={s.id}
            accessibilityLabel={jobs[s.kind][1] + " " + s.id}
            onPress={() => {
              if (!done && g.passenger < 0) {
                g.navigate(s.id);
                close();
              }
            }}
            style={style}
          >
            <Text style={letter(10)}>
              {done
                ? "✓"
                : [
                    "Corn",
                    "Give",
                    "Bus",
                    "Well",
                    "Class",
                    "Drain",
                    "Care",
                    "Light",
                    "Park",
                    "Road",
                    "Boli",
                    "Food",
                    "Sort",
                    "Sun",
                    "Book",
                    "H₂O",
                    "Fix",
                    "Goal",
                    "Aid",
                    "USB",
                    "Stop",
                    "Walk",
                    "Seed",
                    "Pack",
                  ][s.kind]}
            </Text>
          </Tap>
        ) : (
          <View key={s.id} style={style} />
        );
      })}
      {g.actors.map((a) => (
        <View
          key={a.id}
          pointerEvents="none"
          style={{
            position: "absolute",
            left: (a.x / 40 + 3.5) * u - 5,
            top: (3.5 - a.z / 40) * u - 5,
            width: 10,
            height: 10,
            borderRadius: 7,
            backgroundColor: a.id ? a.look.shirt : "#fff",
            borderWidth: 1.7,
            borderColor: a.id ? ink : red,
          }}
        />
      ))}
    </View>
  );
}
const red = "#e93160";
type Overlay = "pause" | "map" | "wallet" | "restart" | "";
function Play({
  g,
  options,
  home,
  leave,
  settings,
  blocking,
  sound,
  again,
  trainingMusic,
  changeDifficulty,
}: Props & {
  changeDifficulty: (i: number) => void;
  g: Round;
  again: () => void;
  leave: () => void;
}) {
  const [menu, change] = useState<Overlay>(""),
    [, paint] = useState(0),
    frame = useRef(0),
    mounted = useRef(true),
    dispose = useRef(() => {}),
    fps = useRef(0);
  const { width: w, height: h } = useWindowDimensions(),
    slim = h < 380 || w < 740;
  const redraw = () => paint((v) => v + 1);
  const ref = useRef({ menu, blocking, options, sound });
  ref.current = { menu, blocking, options, sound };
  const ctl = useRef({ sx: 0, sy: 0, base: 0, flick: false });
  const a = g.player;
  function open(v: Overlay) {
    g.stick.x = g.stick.z = 0;
    g.resetPedals();
    change(v);
  }
  function stick(dx: number, dy: number) {
    if (Math.hypot(dx, dy) < 4) dx = dy = 0;
    const d = Math.max(37, Math.hypot(dx, dy));
    g.stick.x = dx / d;
    g.stick.z = -dy / d;
  }
  function move(x: number, y: number) {
    const c = ctl.current,
      dx = x - c.sx,
      dy = y - c.sy;
    if (g.race) {
      g.steer = clamp(c.base + (dx * 22) / w, -5.75, 5.75);
      if (
        !c.flick &&
        Math.abs(dy) > Math.max(21, h * 0.058) &&
        Math.abs(dy) > Math.abs(dx) * 0.42
      ) {
        g.swipe(dy);
        c.flick = true;
      }
    } else stick(dx, dy);
  }
  const orbitBase = useRef({ yaw: 0, tilt: 0 });
  const surface = useRef({ w, h });
  const target = useRef<{ x: number; y: number } | null>(null);
  const orbit = useContact(
    (x, y, dx, dy, first) => {
      if (first) orbitBase.current = { yaw: g.yaw, tilt: g.tilt };
      g.yaw = orbitBase.current.yaw + (dx * 2 * Math.PI) / w;
      g.tilt = clamp(orbitBase.current.tilt + dy / h, -0.28, 0.48);
    },
    () => {},
  );
  const walking = useContact(
    (x, y) => stick(x - 59, y - 59),
    () => stick(0, 0),
  );
  const pan = React.useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (e) => {
          ctl.current = {
            sx: e.nativeEvent.pageX,
            sy: e.nativeEvent.pageY,
            base: g.steer,
            flick: false,
          };
        },
        onPanResponderMove: (e) => {
          move(e.nativeEvent.pageX, e.nativeEvent.pageY);
        },
        onPanResponderRelease: (e) => {
          const pt = e.nativeEvent.changedTouches?.[0] ?? e.nativeEvent;
          if (g.race && Number.isFinite(pt.pageX)) move(pt.pageX, pt.pageY);
          stick(0, 0);
        },
        onPanResponderTerminate: () => stick(0, 0),
      }),
    [g, w, h],
  );
  useLayoutEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      cancelAnimationFrame(frame.current);
      dispose.current();
    };
  }, []);
  useEffect(() => {
    const bg = AppState.addEventListener("change", (s) => {
      if (s !== "active" && g.phase === "play") open("pause");
    });
    const keys = new Set<string>();
    function key(e: KeyboardEvent) {
      if (g.phase !== "play" || ref.current.menu || ref.current.blocking)
        return;
      if (e.type === "keydown") keys.add(e.key);
      else keys.delete(e.key);
      if (g.driving) {
        e.preventDefault();
        g.gas = keys.has("ArrowUp");
        g.brake = keys.has("ArrowDown");
        g.turn = +keys.has("ArrowRight") - +keys.has("ArrowLeft");
        return;
      }
      if (!g.race) {
        stick(
          (+keys.has("ArrowRight") - +keys.has("ArrowLeft")) * 37,
          (+keys.has("ArrowDown") - +keys.has("ArrowUp")) * 37,
        );
        if (e.type === "keydown" && !e.repeat) {
          if (e.key === " ") {
            e.preventDefault();
            g.act();
          }
          if (e.key === "Escape") g.skipOffer();
        }
      } else if (e.type === "keydown") {
        if (e.key === "ArrowLeft" || e.key === "ArrowRight")
          g.steer = clamp(
            g.steer + (e.key === "ArrowLeft" ? -1 : 1),
            -5.75,
            5.75,
          );
        if (e.key === "ArrowUp" || e.key === "ArrowDown")
          g.swipe(e.key === "ArrowUp" ? -1 : 1);
        if (e.key === " ") g.shove();
      }
    }
    if (Platform.OS === "web") {
      window.addEventListener("keydown", key);
      window.addEventListener("keyup", key);
    }
    return () => {
      bg.remove();
      if (Platform.OS === "web") {
        window.removeEventListener("keydown", key);
        window.removeEventListener("keyup", key);
      }
    };
  }, []);
  function setup(gl: ExpoWebGLRenderingContext) {
    if (!mounted.current) return;
    dispose.current();
    cancelAnimationFrame(frame.current);
    const scene = stageScene(gl);
    dispose.current = scene.dispose;
    let last = -1,
      ui = 0,
      stamp = 0,
      draws = 0,
      prev = "",
      ping = -1,
      rest = false;
    function loop(ms: number) {
      if (!mounted.current) return;
      frame.current = requestAnimationFrame(loop);
      const { menu, blocking, options, sound } = ref.current;
      if (blocking || menu) {
        stamp = draws = 0;
        last = ms;
        rest = false;
        return;
      }
      if (last >= 0 && ms - last < 1000 / options.fps - 0.85) return;
      const dt = last < 0 ? 0 : Math.min(0.16, (ms - last) / 1000);
      last = ms;
      const still = ["results", "ready", "out"].includes(g.phase);
      if (still && rest && g.phase === prev && !g.messageTime) return;
      rest = still;
      g.step(dt);
      if (prev !== g.phase) {
        if (g.phase === "out") sound("bump");
        if (g.phase === "results") sound("clear");
        ui = 0;
        stamp = draws = 0;
        prev = g.phase;
      }
      if (g.ping !== ping) {
        if (ping !== -1 && g.phase === "play") sound("tap");
        ping = g.ping;
        ui = 0;
      }
      scene.draw(g, options.quality);
      const vehicle = g.parked();
      target.current = vehicle < 0 ? null : scene.projectVehicle(g, vehicle);
      gl.endFrameEXP();
      if (!stamp || prev !== g.phase || ms - stamp > 2000) {
        stamp = ms;
        draws = 0;
      } else draws++;
      if (ms - stamp >= 1000) {
        fps.current = Math.round((draws * 1000) / (ms - stamp));
        stamp = ms;
        draws = 0;
      }
      if (ms >= ui) {
        redraw();
        ui =
          ms +
          (vehicle >= 0 ||
          g.driving ||
          g.phase === "convoy" ||
          g.phase === "vote"
            ? 33
            : 80);
      }
    }
    frame.current = requestAnimationFrame(loop);
  }
  const pos = g.ranks().indexOf(a) + 1,
    near = g.nearby(),
    parked = g.parked(),
    dest = g.focus(),
    job = jobs[dest.kind],
    pair = g.partner(dest.kind),
    stop = g.passenger >= 0,
    here = stop ? distance(a, dest) < 6 : !!near;
  const heading = Math.atan2(dest.x - a.x, dest.z - a.z) + g.yaw;
  const next = g.track.gates.filter(
    (b) =>
      b.z > a.z - 1 && b.z - a.z < 41 && Math.abs(b.x - a.x) < b.w / 2 + 0.36,
  )[0];
  const hint = next
    ? ["Jump", "High jump", "Slide", "Dodge", "Dodge", "Catch door"][
        next.kind
      ] +
      "  •  " +
      (next.variant ?? obstacleNames[next.kind]) +
      "  " +
      Math.ceil(next.z - a.z) +
      "m"
    : "";
  const notice = a.ride
    ? "Swipe to steer the danfo"
    : a.lift
      ? "Sky Lift " + Math.ceil(a.lift) + "s"
      : a.immune
        ? "Safe " + Math.ceil(a.immune) + "s"
        : hint;
  const status = [
    a.shield ? "Guard" : "",
    a.magnet ? "Magnet " + Math.ceil(a.magnet) + "s" : "",
    a.boost ? "Zobo " + Math.ceil(a.boost) + "s" : "",
  ]
    .filter(Boolean)
    .join("  •  ");
  const coins = g.wallet.coins + " coins";
  const office = g.state ? g.state + " Governor" : "President";
  const standings = (
    <View style={{ gap: 3 }}>
      {g.ranks().map((p, i) => (
        <View
          key={p.id}
          style={{
            ...line,
            backgroundColor: p === a ? gold : "#e3f3ed",
            borderRadius: 13,
            paddingHorizontal: 11,
            width: Math.min(390, w * 0.75),
            height: slim ? 23 : 30,
          }}
        >
          <Text style={letter(13)}>{i + 1}</Text>
          <View
            style={{
              width: 11,
              height: 11,
              borderRadius: 6,
              backgroundColor: p.look.shirt,
            }}
          />
          <Text style={{ ...letter(13), textAlign: "left", flex: 1 }}>
            {p.name}
            {p === a ? "  •  You" : ""}
          </Text>
          <Text style={letter(13)}>
            {g.race
              ? p.dead
                ? "Out"
                : p.time
                  ? p.time.toFixed(1) + "s"
                  : Math.floor(p.z) + "m"
              : p.points + " pts"}
          </Text>
        </View>
      ))}
    </View>
  );
  const edge = Math.min(
    ...[0, 3.5, 7, 10.5, 12.25, 14].map((t) => Math.abs(g.stage - t)),
  );
  const fade = 0.5 + 0.5 * Math.cos(Math.PI * Math.min(1, edge / 0.71));
  const money = "₦" + g.wallet.funds.toLocaleString("en-US") + ",000";
  const funds = g.wallet.funds ? money : "₦0";
  return (
    <View
      onLayout={(e) => {
        const { width, height } = e.nativeEvent.layout;
        surface.current = { w: width, h: height };
      }}
      style={{ flex: 1, backgroundColor: dark, overflow: "hidden" }}
    >
      <GLView style={StyleSheet.absoluteFill} onContextCreate={setup} />
      {g.phase === "play" && (
        <>
          {!g.race && (
            <View
              {...orbit}
              style={[StyleSheet.absoluteFill, { touchAction: "none" } as any]}
            />
          )}
          {g.race && (
            <View
              {...pan.panHandlers}
              style={[StyleSheet.absoluteFill, { touchAction: "none" } as any]}
            />
          )}
          <View
            pointerEvents="box-none"
            style={{
              ...line,
              position: "absolute",
              top: 6,
              left: 8,
              right: 8,
              justifyContent: "space-between",
            }}
          >
            <View style={{ ...line, gap: 4 }}>
              <Chip
                color={gold}
                value={"#" + pos + " / " + g.actors.length}
                size={17}
              />
              <View style={pill}>
                <Text style={letter(14, "white")}>
                  {g.race ? sectorsAt(a.z) : area(a)}
                </Text>
                <Text style={letter(12, mint)}>
                  {g.race
                    ? Math.floor(a.z) + " / 1200 m"
                    : g.training
                      ? "Free drive"
                      : a.points + " pts   •   " + Math.ceil(g.timer) + "s"}
                </Text>
                <View
                  style={{
                    height: 4,
                    backgroundColor: "#ffffff38",
                    marginTop: 3,
                    borderRadius: 6,
                  }}
                >
                  <View
                    style={{
                      height: 4,
                      borderRadius: 6,
                      width: (clamp(
                        (g.race ? a.z / finish : g.timer / g.total) * 100,
                        0,
                        100,
                      ) + "%") as any,
                      backgroundColor: gold,
                    }}
                  />
                </View>
              </View>
            </View>
            {options.counter && <Chip size={11} value={fps.current + " fps"} />}
            <View style={{ ...line, gap: 4 }}>
              <CoinBalance small={slim} />
              {!g.race && button(funds + "  +", () => open("wallet"), gold, 13)}
              <Record say={(m) => g.tell(m)} />
              {button("Pause", () => open("pause"), "white", 14)}
            </View>
          </View>
          {g.race ? (
            <>
              <View
                pointerEvents="none"
                style={{ position: "absolute", alignSelf: "center", top: 60 }}
              >
                {!!notice && <Chip value={notice} color={gold} size={15} />}
              </View>
              <View
                pointerEvents="none"
                style={{ position: "absolute", left: 11, bottom: 14, gap: 6 }}
              >
                {!!status && <Chip value={status} color={mint} />}
                <Chip
                  size={12}
                  value={
                    "Clean run  •  " + Math.floor(g.cleanMetres) + " / 200 m"
                  }
                />
              </View>
              <View style={{ position: "absolute", bottom: 12, right: 12 }}>
                {button(
                  g.punch ? "Wait " + Math.ceil(g.punch) + "s" : "Shove",
                  () => g.shove(),
                  pink,
                  16,
                  !!g.punch,
                )}
              </View>
            </>
          ) : (
            <>
              <View
                style={{
                  position: "absolute",
                  top: 66,
                  right: 10,
                  alignItems: "center",
                }}
              >
                <Tap
                  accessibilityLabel="Open map"
                  onPress={() => open("map")}
                  style={{
                    borderRadius: 17,
                    borderWidth: 2,
                    borderColor: "white",
                  }}
                >
                  <MapGrid g={g} big={false} close={() => open("")} />
                </Tap>
                <Text
                  style={{
                    ...letter(11, "white"),
                    backgroundColor: dark,
                    borderRadius: 6,
                    paddingHorizontal: 6,
                  }}
                >
                  CITY MAP
                </Text>
              </View>
              <View style={{ position: "absolute", top: 63, left: 9 }}>
                {button(
                  ["Follow", "Top", "POV"][g.view] + " ↻",
                  () => {
                    g.view = (g.view + 1) % 3;
                    if (g.driving && g.view === 2) g.yaw = g.driverHeading;
                    g.tilt = 0;
                    redraw();
                  },
                  mint,
                  13,
                )}
              </View>
              {g.driving && (
                <View style={{ position: "absolute", top: 116, left: 9 }}>
                  {button(
                    "Recenter",
                    () => {
                      g.yaw = g.driverHeading;
                      g.tilt = 0;
                    },
                    blue,
                    12,
                  )}
                </View>
              )}
              {parked >= 0 && (
                <View
                  style={{
                    position: "absolute",
                    alignItems: "center",
                    width: 152,
                    left: clamp(
                      (target.current?.x ?? 0.5) * surface.current.w - 76,
                      10,
                      surface.current.w - 162,
                    ),
                    top: clamp(
                      (target.current?.y ?? 0.42) * surface.current.h - 62,
                      66,
                      surface.current.h - 160,
                    ),
                  }}
                >
                  {button(
                    "Drive " + types[g.cars[parked].kind],
                    () => {
                      g.board(parked);
                      redraw();
                    },
                    blue,
                    15,
                  )}
                  {target.current && (
                    <View
                      style={{
                        borderTopWidth: 10,
                        borderTopColor: blue,
                        borderLeftWidth: 9,
                        borderRightWidth: 9,
                        borderLeftColor: "transparent",
                        borderRightColor: "transparent",
                      }}
                    />
                  )}
                </View>
              )}
              {g.driving ? (
                !menu && !blocking && <Driving g={g} />
              ) : (
                <View
                  {...walking}
                  style={
                    {
                      position: "absolute",
                      bottom: 13,
                      left: 16,
                      width: 118,
                      height: 118,
                      justifyContent: "center",
                      alignItems: "center",
                      borderRadius: 65,
                      borderWidth: 3,
                      borderColor: "#ffffffb0",
                      backgroundColor: "#0820389c",
                      touchAction: "none",
                    } as any
                  }
                >
                  <View
                    pointerEvents="none"
                    style={{
                      width: 56,
                      height: 56,
                      borderRadius: 28,
                      backgroundColor: mint,
                      borderWidth: 4,
                      borderColor: "white",
                      transform: [
                        { translateX: g.stick.x * 29 },
                        { translateY: -g.stick.z * 29 },
                      ],
                    }}
                  />
                </View>
              )}
              <View
                style={{
                  position: "absolute",
                  bottom: g.driving ? 128 : 12,
                  right: 12,
                  gap: 4,
                  alignItems: "flex-end",
                }}
              >
                {g.vehicle >= 0 ? (
                  button(
                    "Exit vehicle",
                    () => {
                      g.leave();
                      redraw();
                    },
                    gold,
                    15,
                  )
                ) : a.wait > 0 ? (
                  <View style={{ ...pill, width: 206, gap: 7, padding: 12 }}>
                    <Text style={letter(14, ice)}>
                      {jobs[city[a.task].kind][0]}
                    </Text>
                    <View
                      style={{
                        height: 5,
                        borderRadius: 4,
                        backgroundColor: "#ffffff40",
                      }}
                    >
                      <View
                        style={{
                          height: 5,
                          borderRadius: 4,
                          backgroundColor: mint,
                          width: `${100 * (1 - a.wait / g.actionTime)}%`,
                        }}
                      />
                    </View>
                  </View>
                ) : here && !stop && near ? (
                  <Pop
                    key={near.id}
                    style={{
                      backgroundColor: "#fffaf0",
                      padding: 10,
                      gap: 5,
                      borderRadius: 23,
                      borderBottomWidth: 4,
                      borderColor: "#d7c9ad",
                      alignItems: "center",
                      minWidth: slim ? 193 : 225,
                    }}
                  >
                    <Text style={letter(12, emerald)}>
                      {job[1].toUpperCase()} • +{job[3]} PTS
                    </Text>
                    <Text style={letter(slim ? 15 : 18, dark)}>{job[0]}?</Text>
                    {pair?.ready && (
                      <Text style={letter(12, emerald)}>
                        {pair.name} • +₦50,000
                      </Text>
                    )}
                    <Text style={letter(12, dark)}>
                      {job[2] ? "₦" + job[2] + ",000" : "Free"} •{" "}
                      {near.kind === 2 ? "Drive two blocks" : job[4] + "s"}
                    </Text>
                    <View style={line}>
                      {button(
                        "Skip",
                        () => {
                          g.skipOffer();
                          redraw();
                        },
                        "#e1e7eb",
                        15,
                      )}
                      {button(
                        "Accept",
                        () => {
                          g.act();
                          redraw();
                        },
                        gold,
                        15,
                      )}
                    </View>
                  </Pop>
                ) : (
                  <>
                    {!g.training && !here && !a.done.has(dest.id) && (
                      <View style={{ ...line, ...pill }}>
                        <Text
                          style={{
                            ...letter(22, gold),
                            transform: [{ rotate: heading + "rad" }],
                          }}
                        >
                          ↑
                        </Text>
                        <Text style={letter(13, "white")}>
                          {stop ? "Drop off" : job[1]} •{" "}
                          {Math.ceil(distance(a, dest))}m
                        </Text>
                      </View>
                    )}
                    {button(
                      stop && here ? "Drop off riders" : "City map",
                      () => {
                        if (stop && here) {
                          g.act();
                          redraw();
                        } else open("map");
                      },
                      here ? gold : blue,
                      15,
                    )}
                  </>
                )}
              </View>
              {g.money > 0 && (
                <View
                  pointerEvents="none"
                  style={{
                    position: "absolute",
                    alignSelf: "center",
                    top: "32%",
                  }}
                >
                  <Chip value="+ ₦50,000" color={mint} size={18} />
                </View>
              )}
            </>
          )}
        </>
      )}
      {g.phase === "vote" && (
        <View style={{ position: "absolute", bottom: 10, alignSelf: "center" }}>
          <Pop>
            <Chip
              size={21}
              value={
                (g.stage < 1
                  ? "Polling station"
                  : g.stage < 1.7
                    ? "Ink the thumb"
                    : g.stage < 2.72
                      ? "Thumbprint the ballot"
                      : g.stage < 4.32
                        ? "Cast the ballot"
                        : "Next voter") +
                "  •  " +
                Math.min(100, Math.round(g.stage * 20)) +
                "%"
              }
              color={gold}
            />
          </Pop>
        </View>
      )}
      {g.phase === "convoy" && (
        <>
          <View
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: "8%",
              backgroundColor: "#000",
            }}
          />
          <View
            style={{
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              height: "10%",
              backgroundColor: "#000",
              justifyContent: "center",
            }}
          >
            <Text style={letter(14, ice)}>
              {a.name} • {office} elect
            </Text>
          </View>
          <View
            pointerEvents="none"
            style={[
              StyleSheet.absoluteFill,
              { backgroundColor: "#000", opacity: fade },
            ]}
          />
          <View style={{ position: "absolute", right: 10, top: 6 }}>
            {button("Home", home, mint, 13)}
            {button("Skip to swearing in", () => g.enter("oath"), ice, 13)}
          </View>
        </>
      )}
      {g.phase === "oath" && (
        <>
          <Shower />
          <View
            style={{ position: "absolute", bottom: 12, alignSelf: "center" }}
          >
            <Pop style={{ ...line, ...pill }}>
              <Text style={letter(slim ? 15 : 20, gold)}>
                Congratulations, {office} {a.name}!
              </Text>
              {button("Home", home, ice, 14)}
            </Pop>
          </View>
        </>
      )}
      {(menu || ["ready", "results", "out"].includes(g.phase)) && (
        <View style={{ ...veil, backgroundColor: "#06283b99" }}>
          <ScrollView
            style={{ width: "100%" }}
            contentContainerStyle={{
              flexGrow: 1,
              justifyContent: "center",
              alignItems: "center",
              paddingVertical: 6,
            }}
          >
            <Pop
              key={menu || g.phase}
              style={{ ...panel, gap: slim ? 5 : 9, padding: slim ? 10 : 16 }}
            >
              {menu === "map" ? (
                <>
                  <View style={line}>
                    <Text style={letter(20)}>City map</Text>
                    {button("Close", () => open(""), blue, 14)}
                  </View>
                  <View style={line}>
                    <MapGrid big g={g} close={() => open("")} />
                    <View style={{ width: Math.min(w * 0.35, 270), gap: 7 }}>
                      <Text style={letter(17)}>
                        {stop
                          ? "Drive to the blue stop"
                          : "Tap a stop to navigate"}
                      </Text>
                      <Text style={letter(13)}>
                        Green is free • Gold costs funds
                      </Text>
                      <Text style={letter(13)}>
                        White is you • Rivals use their kit colours
                      </Text>
                      <Text style={letter(14)}>
                        {a.done.size} / 49 stops • {g.distinctServices} services
                      </Text>
                      {pair && !stop && (
                        <Text style={letter(13, emerald)}>
                          {pair.name} •{" "}
                          {pair.ready
                            ? "Complete " + job[1]
                            : "Pair " +
                              job[1] +
                              " with " +
                              jobs[pair.other][1]}{" "}
                          for ₦50,000
                        </Text>
                      )}
                    </View>
                  </View>
                </>
              ) : menu === "wallet" ? (
                <>
                  <Text style={letter(25)}>Campaign wallet</Text>
                  <Text style={letter(16)}>
                    {coins} • {funds} game cash
                  </Text>
                  {button(
                    "30 coins  →  ₦500,000",
                    () => {
                      if (g.buy("funds")) open("");
                      redraw();
                    },
                    gold,
                    17,
                  )}
                  {button("Back", () => open(""), mint, 15)}
                </>
              ) : menu === "pause" ? (
                <>
                  <Text style={letter(24)}>{g.mode} paused</Text>
                  {standings}
                  <View style={line}>
                    {button("Resume", () => open(""), mint, 14)}
                    {button("Settings", settings, lilac, 14)}
                    {button("Restart", () => open("restart"), gold, 14)}
                    {button("Home", home, pink, 14)}
                  </View>
                </>
              ) : menu === "restart" ? (
                <>
                  <Text style={letter(23)}>
                    Restart this {g.race ? "race" : "campaign"}?
                  </Text>
                  <Text style={letter(14)}>
                    Spent funds and used keys stay spent.
                  </Text>
                  <View style={line}>
                    {button("Keep playing", () => open(""))}
                    {button("Restart", again, gold)}
                  </View>
                </>
              ) : g.phase === "ready" ? (
                <>
                  <Text style={letter(26, dark)}>
                    {g.race ? "Race to Independence Square" : "Win the streets"}
                  </Text>
                  <Text style={letter(16, emerald)}>
                    {a.name} • {office}
                  </Text>
                  <Intensity
                    value={g.intensity}
                    change={(i) => {
                      g.intensity = i;
                      changeDifficulty(i);
                      redraw();
                    }}
                  />
                  {(g.race
                    ? [
                        "Drag to steer freely. Swipe up to jump or down to slide.",
                        "Dodge traffic. Catch an open danfo to ride the door.",
                        "Guard blocks a hit. Sky Lift flies. Zobo boosts speed.",
                        "200 m clean earns 5 coins. A full trail adds 2.",
                      ]
                    : [
                        "Joystick to move • Drag to look • Tap Follow to switch views",
                        "Accept, skip or walk past any stop. You can return later.",
                        "Earn 6 coins for every three different services.",
                        Math.round(g.timer) +
                          " seconds  •  " +
                          funds +
                          " game cash",
                      ]
                  ).map((v, i) => (
                    <Text key={i} style={letter(slim ? 13 : 15)}>
                      {v}
                    </Text>
                  ))}
                  <View style={line}>
                    {button("Home", home, mint, 13)}
                    {button("Back", leave, lilac, 14)}
                    {g.race
                      ? button(
                          g.wallet.keys + " keys  •  Buy 20 coins",
                          () => {
                            g.buy("keys");
                            redraw();
                          },
                          blue,
                          13,
                        )
                      : button("Wallet", () => open("wallet"), blue, 14)}
                    {!g.race &&
                      button(
                        "Training",
                        () => {
                          g.practice();
                          trainingMusic();
                          redraw();
                        },
                        mint,
                        13,
                      )}
                    {button(
                      g.race ? "Run!" : "Go!",
                      () => {
                        g.start();
                        redraw();
                      },
                      gold,
                      19,
                    )}
                  </View>
                </>
              ) : g.phase === "out" ? (
                <>
                  <Text style={letter(29)}>Race over!</Text>
                  <Text style={letter(15)}>
                    {g.message} • {Math.floor(a.z)} m • {coins}
                  </Text>
                  <View style={line}>
                    {button("Candidates", leave, lilac, 14)}
                    {button("Home", home, mint, 13)}
                    {button("Try again", again, blue, 15)}
                    {button(
                      g.wallet.keys
                        ? "Use key  •  " + g.wallet.keys
                        : "Revive  •  20 coins",
                      () => {
                        if (g.wallet.keys || g.buy("keys")) g.revive();
                        redraw();
                      },
                      gold,
                      16,
                    )}
                  </View>
                </>
              ) : (
                <>
                  <Text style={letter(slim ? 22 : 26, dark)}>
                    {pos === 1
                      ? "Congratulations, " + a.name + "!"
                      : g.ranks()[0].name + " wins!"}
                  </Text>
                  <Text style={letter(14, emerald)}>
                    {g.race ? "Finish line" : office + " • Final vote"} • +
                    {g.earned} coins
                  </Text>
                  {standings}
                  <View style={line}>
                    {button("Home", home, lilac, 14)}
                    {button("Candidates", leave, blue, 14)}
                    {button("Replay", again, mint, 14)}
                    {pos === 1 &&
                      button(
                        "Swearing in",
                        () => {
                          g.enter("convoy");
                          redraw();
                        },
                        gold,
                        16,
                      )}
                  </View>
                </>
              )}
            </Pop>
          </ScrollView>
          {g.phase === "results" && pos === 1 && <Shower />}
        </View>
      )}
      {g.phase === "results" && (
        <View
          style={{ position: "absolute", left: 8, top: 8 }}
          pointerEvents="none"
        >
          <CoinBalance small={slim} />
        </View>
      )}
      {g.messageTime > 0 && g.phase !== "out" && (
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            alignSelf: "center",
            bottom: menu || g.phase !== "play" ? 8 : g.driving ? undefined : 68,
            top: g.driving && !menu && g.phase === "play" ? 64 : undefined,
          }}
        >
          <Pop key={g.ping}>
            <Chip value={g.message} color={gold} />
          </Pop>
        </View>
      )}
    </View>
  );
}

function Intensity({
  value,
  change,
}: {
  value: number;
  change: (i: number) => void;
}) {
  const latest = useRef(change);
  latest.current = change;
  const width = useRef(1);
  const pan = React.useMemo(() => {
    const slide = (e: any) =>
      latest.current(
        clamp(
          Math.round((e.nativeEvent.locationX / width.current) * 5 - 0.5),
          0,
          4,
        ),
      );
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderMove: slide,
      onPanResponderGrant: slide,
      onPanResponderTerminationRequest: () => false,
    });
  }, []);
  return (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel="Bot intensity"
      accessibilityValue={{
        min: 0,
        max: 4,
        now: value,
        text: difficulties[value],
      }}
      accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
      onAccessibilityAction={(e) =>
        change(
          clamp(
            value + (e.nativeEvent.actionName === "increment" ? 1 : -1),
            0,
            4,
          ),
        )
      }
      {...pan.panHandlers}
      onLayout={(e) => (width.current = e.nativeEvent.layout.width)}
      style={
        {
          width: "96%",
          height: 53,
          justifyContent: "center",
          backgroundColor: dark,
          borderRadius: 19,
          touchAction: "none",
        } as any
      }
    >
      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          top: 15,
          left: "10%",
          right: "10%",
          height: 3,
          backgroundColor: "#628697",
        }}
      />
      <View pointerEvents="none" style={{ flexDirection: "row" }}>
        {difficulties.map((label, i) => (
          <View
            key={label}
            style={{ width: "20%", alignItems: "center", gap: 4 }}
          >
            <View
              style={{
                width: 18,
                height: 18,
                borderRadius: 12,
                backgroundColor: i <= value ? gold : "#628697",
                borderColor: "white",
                borderWidth: i === value ? 3 : 0,
              }}
            />
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              style={letter(12, i === value ? gold : ice)}
            >
              {label}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}
