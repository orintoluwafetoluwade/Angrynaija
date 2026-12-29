import { ink, pink, mint, lilac, blue, gold, letter } from "../ui";
import React, { useEffect, useRef, useState } from "react";
import {
  AppState,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { GLView, ExpoWebGLRenderingContext } from "expo-gl";
import type { Level, TargetBlock } from "../data/levels";
import { game, dt, Aim } from "./physics";
import { renderer } from "./renderer";
type Props = {
  level: Level;
  paused: boolean;
  onClear: (left: number) => void;
  onFail: () => void;
  onImpact: (m: TargetBlock["material"]) => void;
};
const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));
const initial = { angle: 27, power: 74 };
export default function GameScene(props: Props) {
  const latest = useRef(props);
  latest.current = props;
  const [g] = useState(() => game(props.level));
  const [aim, display] = useState(initial),
    [busy, setBusy] = useState(false),
    [message, say] = useState(
      "Drag left and down to aim  •  Release to launch",
    );
  const [quality, setQuality] = useState(1),
    [view, setView] = useState(0),
    [error, setError] = useState(false);
  const [manual, setManual] = useState(false);
  const [s] = useState(() => ({
    aim: initial,
    zoom: 1,
    frame: 0,
    active: true,
    q: 1,
    angle: -0.25,
    pinch: 0,
    scale: 1,
    drag: false,
    manual: false,
    finished: false,
    dispose: () => {},
    combo: 0,
  }));
  function adjust(a: Aim) {
    if (g.flying || s.finished || latest.current.paused) return;
    s.aim = {
      angle: clamp(Math.round(a.angle), 0, 80),
      power: clamp(Math.round(a.power), 15, 100),
    };
    display(s.aim);
  }
  function fire() {
    if (g.flying || latest.current.paused || s.finished || !g.shots) return;
    g.shoot(s.aim);
    s.combo = 0;
    setBusy(true);
    say("In flight");
  }
  const [pan] = useState(() =>
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        s.drag = false;
        s.pinch = 0;
      },
      onPanResponderMove: (e, { dx, dy }) => {
        const [a, b] = e.nativeEvent.touches;
        if (a && b) {
          const d = Math.hypot(a.pageX - b.pageX, a.pageY - b.pageY);
          if (!s.pinch) {
            s.pinch = d;
            s.scale = s.zoom;
          }
          s.zoom = clamp((s.scale * d) / (s.pinch || 1), 0.72, 1.65);
          s.drag = false;
          return;
        }
        if (s.pinch || g.flying) return;
        s.drag = dx < -9;
        if (!s.drag) return;
        adjust({
          angle: (Math.atan2(dy, -dx) * 180) / Math.PI,
          power: Math.hypot(dx, dy) * 0.8,
        });
      },
      onPanResponderRelease: () => {
        if (s.drag && !s.manual) fire();
        s.drag = false;
      },
      onPanResponderTerminate: () => {
        s.drag = false;
      },
    }),
  );
  useEffect(() => {
    s.active = true;
    const sub = AppState.addEventListener("change", (state) => {
      s.active = state === "active";
    });
    return () => {
      sub.remove();
      s.active = false;
      cancelAnimationFrame(s.frame);
      s.dispose();
    };
  }, []);
  function start(gl: ExpoWebGLRenderingContext) {
    try {
      const r = renderer(gl, props.level, g);
      s.dispose = r.dispose;
      let prev = 0,
        elapsed = 0,
        slow = 0,
        end = 0,
        lastHit = -1;
      function tick(now: number) {
        if (!s.active || latest.current.paused) {
          prev = now;
          s.frame = requestAnimationFrame(tick);
          return;
        }
        if (!s.q && now - prev < 31) {
          s.frame = requestAnimationFrame(tick);
          return;
        }
        const delta = Math.min(0.067, (now - prev) / 1000);
        prev = now;
        try {
          slow -= delta;
          elapsed += delta * (slow > 0 ? 0.45 : 1);
          while (elapsed >= dt) {
            elapsed -= dt;
            if (!g.flying || s.finished) continue;
            const hits = g.step();
            if (hits.length) {
              s.combo += hits.length;
              for (const h of hits) r.burst(h, s.q);
              if (now - lastHit > 65) {
                latest.current.onImpact(hits[0].target.material);
                lastHit = now;
              }
              if (s.combo >= 3) slow = 0.28;
              say(
                (s.combo > 1 ? s.combo + "×  •  " : "") +
                  hits[hits.length - 1].target.label +
                  " CLEARED",
              );
            }
            if (g.blocks.every((b) => b.broken) || (!g.flying && !g.shots)) {
              s.finished = true;
              setBusy(true);
            } else if (!g.flying) {
              setBusy(false);
              if (!s.combo) say("Missed! Adjust the angle or power");
            }
          }
          const won = s.finished && g.blocks.every((b) => b.broken);
          if (s.finished) {
            end += delta;
            if (end > 1.1) {
              if (won) latest.current.onClear(g.shots);
              else latest.current.onFail();
              return;
            }
          }
          r.draw(s.aim, s.angle, s.zoom, s.q, delta, won);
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
  function key(
    label: string,
    press: () => void,
    primary = false,
    disabled = false,
  ) {
    return (
      <Pressable
        disabled={disabled}
        onPress={press}
        style={({ pressed }) => [
          styles.key,
          {
            backgroundColor: primary
              ? gold
              : label === "AUTO" || label === "HOLD"
                ? pink
                : ["LOW", "MED", "HIGH"].includes(label)
                  ? mint
                  : label === "+" || label === "−"
                    ? blue
                    : lilac,
          },
          { opacity: disabled ? 0.45 : pressed ? 0.7 : 1 },
        ]}
      >
        <Text style={[letter(primary ? 19 : 16)]}>{label}</Text>
      </Pressable>
    );
  }
  return (
    <View style={{ flex: 1 }}>
      <View
        style={{ flex: 1, overflow: "hidden", borderRadius: 26 }}
        {...pan.panHandlers}
      >
        <GLView
          style={StyleSheet.absoluteFill}
          onContextCreate={start}
          msaaSamples={2}
        />
        <Text pointerEvents="none" style={styles.notice}>
          {error
            ? "3D unavailable • Restart on a device with OpenGL ES 3"
            : message}
        </Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.txt}>{g.shots} left</Text>
        {key("−", () => adjust({ ...aim, angle: aim.angle - 1 }), false, busy)}
        <Text style={styles.txt}>{aim.angle}°</Text>
        {key("+", () => adjust({ ...aim, angle: aim.angle + 1 }), false, busy)}
        {key("−", () => adjust({ ...aim, power: aim.power - 1 }), false, busy)}
        <Text style={styles.txt}>{aim.power}%</Text>
        {key("+", () => adjust({ ...aim, power: aim.power + 1 }), false, busy)}
        {key(
          manual ? "HOLD" : "AUTO",
          () => {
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
        {key(["SIDE", "3/4", "FRONT"][view], () => {
          const n = (view + 1) % 3;
          s.angle = [-0.25, -0.67, -1.22][n];
          s.zoom = 1;
          setView(n);
        })}
        {key(["LOW", "MED", "HIGH"][quality], () => {
          s.q = (quality + 1) % 3;
          setQuality(s.q);
        })}
        {key("FIRE", fire, true, busy || error)}
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  row: {
    backgroundColor: ink,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-evenly",
    paddingVertical: 7,
  },
  key: {
    paddingHorizontal: 10,
    minWidth: 36,
    height: 41,
    borderBottomWidth: 4,
    borderColor: "#08022a",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#28455c",
    borderRadius: 28,
  },
  txt: letter(18, "#fff6dd"),
  gold: { backgroundColor: "#ffbd33" },
  notice: {
    position: "absolute",
    alignSelf: "center",
    top: 8,
    ...letter(15, "white"),
    backgroundColor: "#28194fe6",
    borderRadius: 22,
    paddingHorizontal: 14,
    paddingVertical: 5,
  },
});
