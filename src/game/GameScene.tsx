import { Wallet } from "./Wallet";
import { Record, native } from "./Record";
import { BallDesign, Options } from "./festival";
import { pull, Grip } from "./aiming";
import * as Haptics from "expo-haptics";
import { locations } from "./locations";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { skins } from "./barriers";
import { Pop, Receipt } from "./Party";
import type { Custom } from "./Builder";
import { items, crew } from "./crew";
import { button, Mark, Tap } from "../ui";
import { useAudioPlayer } from "expo-audio";
import { field, ink, pink, mint, lilac, blue, gold, letter } from "../ui";
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  AppState,
  ScrollView,
  Image,
  Platform,
  PanResponder,
  useWindowDimensions,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { GLView, ExpoWebGLRenderingContext } from "expo-gl";
import type { Level, TargetBlock } from "../data/levels";
import { game, dt, Aim } from "./physics";
import { renderer } from "./renderer";
type Props = {
  options: Options;
  settings: () => void;
  ball: BallDesign;
  onTimeout: () => void;
  onPause: () => void;
  hero: number;
  custom?: Custom;
  coins: number;
  spend: (price: number) => void;
  sound: boolean;
  level: Level;
  paused: boolean;
  onClear: (left: number, gateScore: number) => void;
  onFail: () => void;
  onReplay: () => void;
  onImpact: (m: TargetBlock["material"]) => void;
};
const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));
const initial = { angle: 27, power: 74 };
function BarArt({ top = false }: { top?: boolean }) {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Image
        accessible={false}
        resizeMode="stretch"
        source={
          top
            ? require("../../assets/ui/brush-top.png")
            : require("../../assets/ui/brush-bottom.png")
        }
        style={{ width: "100%", height: "100%" }}
      />
    </View>
  );
}

export default function GameScene(props: Props) {
  const insets = useSafeAreaInsets();
  const viewport = useWindowDimensions();
  const compact = viewport.width - insets.left - insets.right < 660;
  const short = viewport.height - insets.top - insets.bottom < 380;
  useEffect(() => {
    native?.preferRate(props.options.fps);
    return () => {
      native?.preferRate(0);
    };
  }, [props.options.fps]);
  const latest = useRef(props);
  latest.current = props;
  const [g] = useState(() => game(props.level, props.hero, props.custom?.look));
  g.sling.design = props.ball;
  const [distance, move] = useState(0),
    [seconds, count] = useState(props.level.seconds ?? 0),
    [fps, measure] = useState(0);
  const [shop, show] = useState<number | null>(null);
  const [presented, present] = useState(false);
  const [outOfBalls, setOutOfBalls] = useState(false);
  const traffic = useAudioPlayer(require("../../assets/audio/traffic.wav"));
  useEffect(() => {
    traffic.volume = 0.45;
    traffic.loop = true;
    if (props.sound && !props.paused) traffic.play();
    else traffic.pause();
    // useAudioPlayer releases the player on unmount, before passive cleanup here.
  }, [props.paused, props.sound, traffic]);
  const horn = useAudioPlayer(require("../../assets/audio/horn.wav"));
  const beep = useAudioPlayer(require("../../assets/audio/beep.wav"));
  const [receipt, showReceipt] = useState<{
    index: number;
    serial: number;
  } | null>(null);
  const serial = useRef(0);
  const pay = useAudioPlayer(require("../../assets/audio/coin.wav"));
  const launch = useAudioPlayer(require("../../assets/audio/launch.wav"));
  function effect(player: typeof pay, volume = 0.46) {
    if (latest.current.sound) {
      player.volume = volume;
      void player
        .seekTo(0)
        .then(() => {
          if (s.mounted && latest.current.sound && !latest.current.paused)
            player.play();
        })
        .catch(() => {});
    }
  }
  const transaction = useRef(false);
  function buy(i: number) {
    if (
      transaction.current ||
      g.flying ||
      (!g.shots && !outOfBalls) ||
      props.coins < items[i].cost
    )
      return;
    if (!g.boost(i)) return;
    transaction.current = true;
    effect(pay);
    props.spend(items[i].cost);
    if (outOfBalls) {
      setOutOfBalls(false);
      setBusy(false);
    }
    if (i !== 0 || outOfBalls) selectMode("Aim");
    showReceipt({ index: i, serial: ++serial.current });
    show(null);
    say(
      i === 0 ? "Extra ball added!" : items[i].name + " ready • Aim and fire!",
    );
  }
  const [aim, display] = useState(initial),
    [busy, setBusy] = useState(false),
    [message, say] = useState("Pull left and down to shoot");
  const quality = props.options.quality;
  const [mode, setMode] = useState("Aim"),
    [scale, zoomLabel] = useState(100),
    [error, setError] = useState(false);
  const [manual, setManual] = useState(false);
  const [s] = useState(() => ({
    aim: initial,
    zoom: 1,
    mode: "Aim",
    grip: null as Grip | null,
    width: 0,
    height: 0,
    grab: 0,
    from: initial,
    full: false,
    pitch: 0.19,
    focusX: 0,
    focusY: 0,
    startX: 0,
    startY: 0,
    startYaw: 0,
    startPitch: 0,
    multi: false,
    locked: false,
    frame: 0,
    mounted: true, // Web GLView can start in a child ref before our layout effect.
    generation: 0,
    active: true,
    q: quality,
    angle: -0.105,
    pinch: 0,
    scale: 1,
    drag: false,
    manual: false,
    finished: false,
    dispose: () => {},
    combo: 0,
    gateHit: false,
  }));
  const surface = useRef<View>(null);
  s.q = quality;
  s.locked = outOfBalls || shop !== null || props.paused;
  function zoom(n: number) {
    s.zoom = clamp(n, 0.5, 2.6);
    zoomLabel(Math.round(s.zoom * 100));
  }
  function resetView() {
    s.angle = -0.105;
    s.pitch = 0.19;
    s.focusX = 0;
    s.focusY = 0;
    zoom(1);
  }
  function selectMode(m: string) {
    s.drag = false;
    s.mode = m;
    setMode(m);
    if (m === "Aim") {
      say(
        "Pull left and down • " + (s.manual ? "Tap FIRE" : "Release to fire"),
      );
    } else
      say(
        m === "Pan"
          ? "Drag to move • Tap Fit to reset"
          : "Drag to rotate • Pinch or scroll to zoom",
      );
  }
  useEffect(() => {
    if (Platform.OS !== "web") return;
    const node = surface.current as unknown as HTMLElement;
    function wheel(e: WheelEvent) {
      if (s.locked) return;
      e.preventDefault();
      zoom(
        s.zoom *
          Math.exp(
            -clamp(e.deltaY * (e.deltaMode === 1 ? 16 : 1), -120, 120) * 0.002,
          ),
      );
    }
    node?.addEventListener("wheel", wheel, { passive: false });
    return () => node?.removeEventListener("wheel", wheel);
  }, []);
  function adjust(a: Aim) {
    if (g.flying || s.finished || latest.current.paused) return;
    const next = {
      angle: clamp(Math.round(a.angle), 0, 80),
      power: clamp(Math.round(a.power), 15, 100),
    };
    if (next.power === s.aim.power && next.angle === s.aim.angle) return;
    s.aim = next;
    display(next);
  }
  function fire() {
    if (g.flying || latest.current.paused || s.finished || !g.shots) return;
    showReceipt(null);
    effect(launch);
    g.shoot(s.aim);
    s.combo = 0;
    s.gateHit = false;
    setBusy(true);
    say("In flight");
  }
  const [pan] = useState(() =>
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (e) => {
        const { locationX: x, locationY: y } = e.nativeEvent;
        s.from = s.aim;
        s.full = false;
        s.grab =
          !g.flying &&
          s.grip &&
          Math.hypot(x - s.grip.x * s.width, y - s.grip.y * s.height) <
            Math.max(27, s.grip.pixels * s.height * 0.32)
            ? s.grip.pixels * s.height
            : 0;

        s.drag = false;
        s.pinch = 0;
        s.multi = false;
        s.startYaw = s.angle;
        s.startPitch = s.pitch;
        s.startX = s.focusX;
        s.startY = s.focusY;
      },
      onPanResponderStart: (e) => {
        if (e.nativeEvent.touches.length > 1) {
          s.multi = true;
          s.drag = false;
        }
      },
      onPanResponderMove: (e, { dx, dy }) => {
        const [a, b] = e.nativeEvent.touches;
        if (a && b) {
          const d = Math.hypot(a.pageX - b.pageX, a.pageY - b.pageY);
          if (!s.pinch) {
            s.pinch = d;
            s.scale = s.zoom;
          }
          s.multi = true;
          zoom((s.scale * d) / (s.pinch || 1));
          s.drag = false;
          return;
        }
        if (s.multi || s.locked) return;
        if (!s.grab && s.mode === "Look") {
          s.angle = s.startYaw - dx * 0.009;
          s.pitch = clamp(s.startPitch + dy * 0.005, 0.055, 1.13);
          return;
        }
        if (!s.grab && s.mode === "Pan") {
          s.focusX = clamp(s.startX - (dx * 0.021) / s.zoom, -6, 5);
          s.focusY = clamp(s.startY + (dy * 0.021) / s.zoom, -1.6, 3.6);
          return;
        }
        if (g.flying) return;
        const next = pull(Math.cos(s.angle) < 0 ? -dx : dx, dy, s.from, s.grab);
        s.drag = !!next;
        if (!next) return;
        adjust(next);
        if (!s.full && s.aim.power === 100) {
          s.full = true;
          if (latest.current.options.vibrate)
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(
              () => {},
            );
        }
      },
      onPanResponderRelease: () => {
        if (
          s.drag &&
          !s.manual &&
          !s.multi &&
          !s.locked &&
          (s.mode === "Aim" || s.grab)
        )
          fire();
        s.drag = false;
      },
      onPanResponderTerminate: () => {
        s.drag = false;
      },
    }),
  );
  // Stop rendering before GLView unregisters the native context.
  useLayoutEffect(() => {
    s.mounted = true;
    s.active = true;
    const sub = AppState.addEventListener("change", (state) => {
      s.active = state === "active";
    });
    return () => {
      s.mounted = false;
      sub.remove();
      s.active = false;
      cancelAnimationFrame(s.frame);
      s.dispose();
    };
  }, []);
  function start(gl: ExpoWebGLRenderingContext) {
    if (!s.mounted) return;
    const generation = ++s.generation;
    cancelAnimationFrame(s.frame);
    s.dispose();
    s.dispose = () => {};
    try {
      const r = renderer(gl, props.level, g);
      s.dispose = r.dispose;
      // Present a full surface immediately, before the first animation callback.
      r.draw(
        s.aim,
        s.angle,
        s.zoom,
        s.q,
        0,
        false,
        s.pitch,
        s.focusX,
        s.focusY,
        s.height,
      );
      s.grip = r.grip;
      gl.endFrameEXP();
      // Keep a street image over the native surface until a frame has been
      // submitted and Android has had a chance to composite the GL texture.
      requestAnimationFrame(() => {
        if (s.mounted && generation === s.generation) present(true);
      });
      let lastArmor = -Infinity;
      let honk = 1.1;
      let prev = 0,
        elapsed = 0,
        slow = 0,
        end = 0,
        lastHit = -1;
      let remaining = (props.level.seconds ?? 0) * 1000,
        since = 0,
        frames = 0,
        due = 0;
      function tick(now: number) {
        if (!s.mounted || generation !== s.generation) return;
        if (!s.active || latest.current.paused) {
          prev = now;
          since = due = frames = 0;
          s.frame = requestAnimationFrame(tick);
          return;
        }
        if (now + 1 < due) {
          s.frame = requestAnimationFrame(tick);
          return;
        }
        const opts = latest.current.options;
        const interval = 1000 / opts.fps;
        due = (due && now - due < interval ? due : now) + interval;
        if (!since) since = now;
        else if (opts.counter) frames++;
        if (opts.counter && now - since >= 750) {
          measure(Math.round((frames * 1000) / (now - since)));
          frames = 0;
          since = now;
        }
        const ms = prev ? now - prev : 0;
        if (props.level.seconds && !s.finished) {
          const old = Math.ceil(remaining / 1000);
          remaining = Math.max(0, remaining - ms);
          if (Math.ceil(remaining / 1000) !== old)
            count(Math.ceil(remaining / 1000));
          if (remaining <= 0) {
            s.finished = true;
            latest.current.onTimeout();
            return;
          }
        }
        const delta = Math.min(0.067, ms / 1000);
        prev = now;
        try {
          honk -= delta;
          if (honk <= 0) {
            honk = 2.5 + Math.random() * 4.2;
            if (latest.current.sound && props.level.id !== 5) {
              const fx = Math.random() < 0.5 ? horn : beep;
              effect(fx, 0.35);
            }
          }
          slow -= delta;
          elapsed += delta * (slow > 0 ? 0.45 : 1);
          while (elapsed >= dt) {
            elapsed -= dt;
            if (!g.flying || s.finished) continue;
            const before = g.blocks.map((b) => b.hp + b.frame);
            const hits = g.step();
            const event = g.gateEvent;
            if (event) {
              const gate = g.gates[event.index];
              s.gateHit = true;
              r.smash(event, s.q);
              slow = 0.22;
              lastHit = now;
              latest.current.onImpact(skins[gate.skin].material);
              say(
                gate.hp ? "Steel cracked • 1 hit left" : "Gate smashed! +150",
              );
            }
            const damaged = g.blocks.filter(
              (b, i) => !b.broken && before[i] > b.hp + b.frame,
            );
            if (damaged.length) {
              for (const b of damaged) r.resist(b);
              const b = damaged.sort((a, b) => b.hp - a.hp)[0];
              lastArmor = now;
              slow = 0.18;
              latest.current.onImpact(b.target.material);
              lastHit = now;
              say(
                b.target.label +
                  " • " +
                  (b.frame ? b.frame + " brace left" : "Exposed") +
                  " • " +
                  b.hp +
                  " HP left",
              );
            }
            if (hits.length) {
              s.combo += hits.length;
              for (const h of hits) r.burst(h, s.q);
              if (now - lastHit > 65) {
                latest.current.onImpact(hits[0].target.material);
                lastHit = now;
              }
              if (s.combo >= 3) slow = 0.28;
              if (now - lastArmor > 1000)
                say(
                  (s.combo > 1 ? s.combo + "×  •  " : "") +
                    hits[hits.length - 1].target.label +
                    " CLEARED",
                );
            }
            const cleared = g.blocks.every((b) => b.broken);
            const empty = !g.flying && !g.shots;
            if (
              !cleared &&
              empty &&
              items.some((it) => latest.current.coins >= it.cost)
            ) {
              // Keep the settled board alive while the player decides.
              transaction.current = false;
              setOutOfBalls(true);
              say("Out of balls!");
            } else if (cleared || empty) {
              s.finished = true;
              setBusy(true);
            } else if (!g.flying) {
              setBusy(false);
              if (s.combo > 1)
                say(
                  s.combo +
                    "× combo • " +
                    g.blocks.filter((b) => !b.broken).length +
                    " boxes left",
                );
              else if (
                !s.combo &&
                !s.gateHit &&
                !g.blocks.some((b) => b.damaged)
              )
                say("Missed! Adjust the angle or power");
            }
          }
          const won = s.finished && g.blocks.every((b) => b.broken);
          if (s.finished) {
            end += delta;
            if (end > (won && props.level.id === 10 ? 3 : 1.3)) {
              if (won)
                latest.current.onClear(
                  Math.max(0, g.shots - g.extra),
                  g.gateScore,
                );
              else latest.current.onFail();
              return;
            }
          }
          r.draw(
            s.aim,
            s.angle,
            s.zoom,
            s.q,
            delta,
            won,
            s.pitch,
            s.focusX,
            s.focusY,
            s.height,
          );
          s.grip = r.grip;
          gl.endFrameEXP();
          s.frame = requestAnimationFrame(tick);
        } catch (e) {
          console.error(e);
          setError(true);
        }
      }
      s.frame = requestAnimationFrame(tick);
    } catch (e) {
      console.error(e);
      setError(true);
    }
  }
  const brass = "#ffcd35",
    snow = "#fff9e6",
    slate = "#fffef7";
  const type = (size: number, color = snow) => ({
    fontSize: size,
    color,
    fontFamily: size >= 16 ? "Fredoka" : "Lexend",
    includeFontPadding: false,
  });
  function key(
    label: string,
    press: () => void,
    primary = false,
    disabled = false,
    description = label,
  ) {
    const step = label === "+" || label === "−";
    const color = primary
      ? "#d41942"
      : step
        ? "#fff"
        : label === "HOLD" || label === "AUTO"
          ? "#102344"
          : "#963382";
    return (
      <Tap
        accessibilityLabel={description}
        disabled={disabled}
        onPress={press}
        style={({ pressed }) => [
          styles.key,
          {
            backgroundColor: color,
            opacity: disabled ? 0.56 : 1,
            minWidth: primary
              ? compact
                ? 74
                : Math.min(146, viewport.width * 0.16)
              : 48,
            paddingHorizontal: step ? 0 : compact ? 4 : 9,
            borderBottomWidth: pressed ? 0 : 3,
            borderBottomColor: primary ? "#970c2b" : "#18171526",
            transform: [{ translateY: pressed ? 2 : 0 }],
          },
        ]}
      >
        {step ? (
          <Mark name={label === "+" ? "plus" : "minus"} color={field} />
        ) : (
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            {primary && (
              <Image
                accessible={false}
                source={require("../../assets/ui/bolt.png")}
                style={{ width: compact ? 17 : 23, height: compact ? 21 : 28 }}
              />
            )}
            <Text style={type(primary ? (compact ? 17 : 22) : 12, "white")}>
              {label}
            </Text>
          </View>
        )}
      </Tap>
    );
  }
  const points = g.gateScore + g.blocks.filter((b) => b.broken).length * 100;
  const remaining = g.gates.filter((gate) => gate.hp > 0).length;
  return (
    <View style={{ flex: 1, backgroundColor: field }}>
      <View
        style={[
          styles.row,
          { paddingVertical: 3, gap: 3, paddingHorizontal: 5 },
        ]}
      >
        <BarArt top />
        <View
          style={{
            flexGrow: 1,
            minWidth: compact ? 65 : 100,
            flexBasis: 0,
            paddingLeft: 5,
          }}
        >
          <Text numberOfLines={1} style={type(compact ? 12 : 15, "white")}>
            {String(props.level.id).padStart(2, "0")} {props.level.title}
          </Text>
          <Text numberOfLines={1} style={type(11, "white")}>
            {props.options.counter
              ? fps + " fps"
              : locations[props.level.id - 1]}
          </Text>
        </View>
        {props.level.seconds && (
          <Text style={letter(18, seconds < 11 ? "#ffdf39" : "white")}>
            {seconds}s
          </Text>
        )}
        <Record say={say} />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ flexGrow: 0, flexShrink: 1 }}
          contentContainerStyle={{ gap: 3, alignItems: "center" }}
        >
          {" "}
          {["Look", "Pan", "Aim"].map((m) => (
            <Tap
              key={m}
              accessibilityState={{ selected: mode === m }}
              onPress={() => selectMode(m)}
              style={[
                styles.lens,
                { backgroundColor: mode === m ? "#102344" : slate },
              ]}
            >
              <Text style={type(13, mode === m ? snow : field)}>{m}</Text>
            </Tap>
          ))}
          <Tap
            accessibilityLabel="Zoom out"
            style={styles.lens}
            onPress={() => zoom(s.zoom / 1.2)}
          >
            <Mark name="minus" color={ink} />
          </Tap>
          <Tap
            accessibilityLabel="Reset camera"
            style={styles.lens}
            onPress={resetView}
          >
            <Text style={type(12, ink)}>Fit {scale}%</Text>
          </Tap>
          <Tap
            accessibilityLabel="Zoom in"
            style={styles.lens}
            onPress={() => zoom(s.zoom * 1.2)}
          >
            <Mark name="plus" color={ink} />
          </Tap>
          {
            <Tap
              accessibilityLabel="Move catapult"
              disabled={busy}
              onPress={() => {
                if (!g.flying && !s.finished) {
                  const n = (distance + 1) % 4;
                  g.sling.x = -5 - n;
                  move(n);
                  say(
                    n
                      ? "Slingshot moved back " + n + " m"
                      : "Original position",
                  );
                }
              }}
              style={[styles.lens, { backgroundColor: blue }]}
            >
              <Text style={letter(11)}>Back {distance}m</Text>
            </Tap>
          }
          <Tap
            accessibilityLabel="Restart level"
            style={styles.lens}
            onPress={props.onReplay}
          >
            <Mark name="retry" color={ink} />
          </Tap>
        </ScrollView>{" "}
        <Tap
          accessibilityLabel="Pause"
          style={[styles.lens, { backgroundColor: gold }]}
          onPress={props.onPause}
        >
          <Mark name="pause" color={ink} />
        </Tap>
      </View>
      <View style={{ flex: 1 }}>
        <View
          collapsable={false}
          style={StyleSheet.absoluteFill}
          ref={surface}
          onLayout={({ nativeEvent: { layout } }) => {
            s.width = layout.width;
            s.height = layout.height;
          }}
          {...pan.panHandlers}
        >
          <GLView
            style={StyleSheet.absoluteFill}
            onContextCreate={start}
            msaaSamples={2}
          />
          {!presented && !error && (
            <View pointerEvents="none" style={StyleSheet.absoluteFill}>
              <Image
                resizeMode="cover"
                style={{ width: "100%", height: "100%" }}
                source={
                  props.level.seconds
                    ? require("../../assets/ui/mode1.png")
                    : props.level.blast
                      ? require("../../assets/ui/mode2.png")
                      : require("../../assets/ui/mode0.png")
                }
              />
            </View>
          )}
        </View>
        <View
          pointerEvents="box-none"
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            flexDirection: "row",
            justifyContent: "space-between",
            paddingHorizontal: 6,
            paddingTop: 4,
            gap: 5,
            alignItems: "flex-start",
          }}
        >
          <View
            pointerEvents="none"
            style={[styles.notice, { maxWidth: "29%" }]}
          >
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 5 }}
            >
              <Wallet small />
              <Text
                numberOfLines={1}
                style={[type(12, brass), { flexShrink: 1 }]}
              >
                {props.custom?.name ?? crew[props.hero].name}
              </Text>
            </View>
            <Pop key={points}>
              <Text style={type(12)}>
                {compact ? g.shots + " balls · " : ""}
                {points} pts ·{" "}
                {remaining
                  ? remaining + " gate" + (remaining === 1 ? "" : "s")
                  : "Open"}
              </Text>
            </Pop>
          </View>
          <View pointerEvents="none" style={[styles.notice, { flexShrink: 1 }]}>
            <Pop key={message}>
              <Text style={[type(short ? 12 : 14), { textAlign: "center" }]}>
                {error ? "3D unavailable • OpenGL ES 3 required" : message}
              </Text>
            </Pop>
          </View>
          <View style={{ flexDirection: "row", gap: 3 }}>
            {items.slice(0, props.level.blast ? 1 : 3).map((it, i) => (
              <Tap
                key={it.name}
                disabled={busy}
                accessibilityLabel={it.name}
                onPress={() => {
                  transaction.current = false;
                  show(i);
                }}
                style={[
                  styles.lens,
                  {
                    backgroundColor: [mint, blue, gold][i],
                    borderBottomColor: "#18171526",
                    opacity: busy ? 0.65 : 1,
                  },
                ]}
              >
                <Text style={type(compact ? 10 : 12, ink)}>
                  {i && i === g.booster ? "Ready!" : it.name}
                </Text>
                <Text style={type(10, ink)}>{it.cost} coins</Text>
              </Tap>
            ))}
          </View>
        </View>
      </View>
      <View style={[styles.row, { paddingVertical: 2 }]}>
        <BarArt />
        {!compact && (
          <Pop
            key={g.shots}
            style={{ flexDirection: "row", alignItems: "center", gap: 4 }}
          >
            <Image
              source={require("../../assets/ui/ball.png")}
              style={{ width: 27, height: 27 }}
            />
            <View style={{ alignItems: "center" }}>
              <Text style={type(17, "white")}>
                {g.shots}/{props.level.balls + g.extra}
              </Text>
              <Text style={type(10, "white")}>Balls</Text>
            </View>
          </Pop>
        )}
        <View style={[styles.cluster, { backgroundColor: "#154bc7" }]}>
          {key(
            "−",
            () => adjust({ ...aim, angle: aim.angle - 1 }),
            false,
            busy,
            "Decrease angle",
          )}
          <View style={{ alignItems: "center", width: compact ? 42 : 58 }}>
            <Text style={type(10, "white")}>Angle</Text>
            <Text style={type(18, "white")}>{aim.angle}°</Text>
          </View>
          {key(
            "+",
            () => adjust({ ...aim, angle: aim.angle + 1 }),
            false,
            busy,
            "Increase angle",
          )}
        </View>
        <View style={[styles.cluster, { backgroundColor: "#642ac5" }]}>
          {key(
            "−",
            () => adjust({ ...aim, power: aim.power - 1 }),
            false,
            busy,
            "Decrease power",
          )}
          <View style={{ alignItems: "center", width: compact ? 42 : 58 }}>
            <Text style={type(10, "white")}>Power</Text>
            <Text style={type(17, "white")}>{aim.power}%</Text>
            <View
              style={{
                flexDirection: "row",
                gap: 1,
                transform: [{ skewX: "-12deg" }],
              }}
            >
              {Array.from({ length: 8 }, (_, i) => (
                <View
                  key={i}
                  style={{
                    backgroundColor: "#ffffff44",
                    width: compact ? 4 : 5,
                    height: 5,
                    borderRadius: 1,
                    overflow: "hidden",
                  }}
                >
                  <View
                    style={{
                      height: 5,
                      width:
                        Math.max(0, Math.min(1, aim.power * 0.08 - i)) *
                        (compact ? 4 : 5),
                      backgroundColor: i < 5 ? "#56ffec" : "#ffe63c",
                    }}
                  />
                </View>
              ))}
            </View>
          </View>
          {key(
            "+",
            () => adjust({ ...aim, power: aim.power + 1 }),
            false,
            busy,
            "Increase power",
          )}
        </View>
        {key(
          manual ? "HOLD" : "AUTO",
          () => {
            selectMode("Aim");
            s.manual = !manual;
            setManual(s.manual);
            say(
              s.manual
                ? "Drag to aim, then tap FIRE"
                : "Release your drag to fire",
            );
          },
          false,
          busy,
        )}
        {key(["LOW", "MED", "HIGH"][quality], props.settings)}
        {key("FIRE", fire, true, busy || error)}
      </View>
      {receipt && (
        <Receipt
          key={receipt.serial}
          title={items[receipt.index].name}
          cost={items[receipt.index].cost}
        />
      )}
      {outOfBalls && shop === null && (
        <View style={styles.overlay}>
          <Pop style={styles.offer}>
            <Text style={letter(26)}>Out of balls! • {props.coins} coins</Text>
            <Text style={letter(16, "#6e32a6")}>
              Choose one more shot and keep your progress.
            </Text>
            <View
              style={{
                flexDirection: "row",
                gap: 6,
                flexWrap: "wrap",
                justifyContent: "center",
              }}
            >
              {items.slice(0, props.level.blast ? 1 : 3).map((item, i) => (
                <View key={item.name}>
                  {button(
                    item.name + " • " + item.cost,
                    () => show(i),
                    [mint, blue, gold][i],
                    16,
                    props.coins < item.cost,
                  )}
                </View>
              ))}
            </View>
            {button("Replay for free", props.onReplay, pink, 16)}
          </Pop>
        </View>
      )}
      {shop !== null && (
        <View style={styles.overlay}>
          <Pop style={styles.offer}>
            <Text style={letter(29)}>{items[shop].name}</Text>
            <Text style={letter(17)}>
              {outOfBalls && shop !== 0 ? "Includes 1 ball • " : ""}
              {items[shop].desc}
            </Text>
            <Text style={letter(16, "#6e32a6")}>
              Wallet • {props.coins} coins
            </Text>
            {shop !== 0 && g.booster !== 0 ? (
              <Text style={letter(16)}>Fire your current booster first.</Text>
            ) : props.coins < items[shop].cost ? (
              <Text style={letter(17, "#bc214b")}>
                Not enough coins • {items[shop].cost - props.coins} more needed
              </Text>
            ) : null}
            <View style={{ flexDirection: "row", gap: 10 }}>
              {button("Cancel", () => show(null), lilac)}
              {button(
                "Buy • " + items[shop].cost + " coins",
                () => buy(shop),
                gold,
                17,
                props.coins < items[shop].cost ||
                  (shop !== 0 && g.booster !== 0),
              )}
            </View>
          </Pop>
        </View>
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  overlay: {
    position: "absolute" as const,
    left: 0,
    top: 0,
    bottom: 0,
    right: 0,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#1c1049ab",
  },
  offer: {
    borderRadius: 28,
    borderWidth: 4,
    borderColor: ink,
    backgroundColor: "#fffef5",
    padding: 12,
    alignItems: "center",
    gap: 7,
    maxWidth: "98%",
  },
  cluster: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 40,
    padding: 2,
  },
  lens: {
    paddingHorizontal: 6,
    minWidth: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fffef7",
    borderRadius: 27,
    borderBottomWidth: 3,
    borderColor: "#1817151a",
  },
  row: {
    backgroundColor: field,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-evenly",
    paddingVertical: 4,
  },
  key: {
    height: 48,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    borderBottomWidth: 3,
  },
  notice: {
    backgroundColor: "#181715ec",
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 22,
    borderLeftWidth: 0,
    borderColor: mint,
  },
});
