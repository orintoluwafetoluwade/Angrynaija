import { Pop, Receipt } from "./Party";
import type { Custom } from "./Builder";
import { items, crew } from "./crew";
import { button } from "../ui";
import { useAudioPlayer } from "expo-audio";
import { ink, pink, mint, lilac, blue, gold, letter } from "../ui";
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  AppState,
  Platform,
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
  hero: number;
  custom?: Custom;
  coins: number;
  spend: (price: number) => void;
  sound: boolean;
  level: Level;
  paused: boolean;
  onClear: (left: number) => void;
  onFail: () => void;
  onReplay: () => void;
  onImpact: (m: TargetBlock["material"]) => void;
};
const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));
const initial = { angle: 27, power: 74 };
export default function GameScene(props: Props) {
  const latest = useRef(props);
  latest.current = props;
  const [g] = useState(() => game(props.level, props.hero, props.custom?.look));
  const [shop, show] = useState<number | null>(null);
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
    [message, say] = useState(
      "Drag to look • Pinch or scroll to zoom • Tap Aim to shoot",
    );
  const [quality, setQuality] = useState(1),
    [mode, setMode] = useState("Look"),
    [scale, zoomLabel] = useState(100),
    [error, setError] = useState(false);
  const [manual, setManual] = useState(false);
  const [s] = useState(() => ({
    aim: initial,
    zoom: 1,
    mode: "Look",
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
  const surface = useRef<View>(null);
  s.locked = outOfBalls || shop !== null || props.paused;
  function zoom(n: number) {
    s.zoom = clamp(n, 0.7, 2.6);
    zoomLabel(Math.round(s.zoom * 100));
  }
  function resetView() {
    s.angle = -0.25;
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
      resetView();
      say(
        "Pull left and down to aim • " +
          (s.manual ? "Tap FIRE" : "Release to fire"),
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
    s.aim = {
      angle: clamp(Math.round(a.angle), 0, 80),
      power: clamp(Math.round(a.power), 15, 100),
    };
    display(s.aim);
  }
  function fire() {
    if (g.flying || latest.current.paused || s.finished || !g.shots) return;
    showReceipt(null);
    effect(launch);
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
        if (s.mode === "Look") {
          s.angle = clamp(s.startYaw - dx * 0.006, -1.34, 1.34);
          s.pitch = clamp(s.startPitch + dy * 0.005, 0.055, 1.13);
          return;
        }
        if (s.mode === "Pan") {
          s.focusX = clamp(s.startX - (dx * 0.021) / s.zoom, -6, 5);
          s.focusY = clamp(s.startY + (dy * 0.021) / s.zoom, -1.6, 3.6);
          return;
        }
        if (g.flying) return;
        s.drag = dx < -9;
        if (!s.drag) return;
        adjust({
          angle: (Math.atan2(dy, -dx) * 180) / Math.PI,
          power: Math.hypot(dx, dy) * 0.8,
        });
      },
      onPanResponderRelease: () => {
        if (s.drag && !s.manual && !s.multi && !s.locked && s.mode === "Aim")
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
      let lastArmor = -Infinity;
      let honk = 1.1;
      let prev = 0,
        elapsed = 0,
        slow = 0,
        end = 0,
        lastHit = -1;
      function tick(now: number) {
        if (!s.mounted || generation !== s.generation) return;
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
            const before = g.blocks.map((b) => b.hp);
            const hits = g.step();
            const damaged = g.blocks.filter(
              (b, i) => !b.broken && before[i] > b.hp,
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
                  b.target.material +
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
            if (!cleared && empty && items.some(it => latest.current.coins >= it.cost)) {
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
              else if (!s.combo && !g.blocks.some((b) => b.damaged))
                say("Missed! Adjust the angle or power");
            }
          }
          const won = s.finished && g.blocks.every((b) => b.broken);
          if (s.finished) {
            end += delta;
            if (end > (won && props.level.id === 10 ? 3 : 1.3)) {
              if (won) latest.current.onClear(Math.max(0, g.shots - g.extra));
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
          );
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
        ref={surface}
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
      <View
        style={{
          position: "absolute",
          left: 10,
          top: 8,
          paddingHorizontal: 10,
          paddingVertical: 5,
          borderRadius: 16,
          backgroundColor: ink,
        }}
        pointerEvents="none"
      >
        <Text style={letter(15, gold)}>
          {props.custom?.name ?? crew[props.hero].name} • {props.coins} coins
        </Text>
      </View>
      <View style={{ position: "absolute", right: 8, top: 8, gap: 4 }}>
        {items.map((it, i) => (
          <View key={it.name}>
            {button(
              i && i === g.booster ? "Ready!" : it.name,
              () => {
                transaction.current = false;
                show(i);
              },
              [mint, blue, gold][i],
              14,
              busy,
            )}
          </View>
        ))}
      </View>
      <View
        style={{
          position: "absolute",
          bottom: 61,
          left: 8,
          flexDirection: "row",
          gap: 4,
        }}
      >
        {["Look", "Pan", "Aim"].map((m) => (
          <Pressable
            key={m}
            accessibilityRole="button"
            accessibilityState={{ selected: mode === m }}
            onPress={() => selectMode(m)}
            style={[styles.lens, { backgroundColor: mode === m ? gold : ink }]}
          >
            <Text style={letter(15, mode === m ? ink : "white")}>{m}</Text>
          </Pressable>
        ))}
      </View>
      <View
        style={{
          position: "absolute",
          bottom: 61,
          right: 8,
          flexDirection: "row",
          gap: 3,
        }}
      >
        <Pressable
          accessibilityLabel="Zoom out"
          style={styles.lens}
          onPress={() => zoom(s.zoom / 1.2)}
        >
          <Text style={letter(19, "white")}>−</Text>
        </Pressable>
        <Pressable
          accessibilityLabel="Reset camera"
          style={styles.lens}
          onPress={resetView}
        >
          <Text style={letter(14, mint)}>Fit {scale}%</Text>
        </Pressable>
        <Pressable
          accessibilityLabel="Zoom in"
          style={styles.lens}
          onPress={() => zoom(s.zoom * 1.2)}
        >
          <Text style={letter(19, "white")}>+</Text>
        </Pressable>
      </View>
      <View style={styles.row}>
        <Pop key={g.shots}>
          <Text style={letter(16, gold)}>
            {g.shots}/{props.level.balls + g.extra} balls
          </Text>
        </Pop>
        {key("−", () => adjust({ ...aim, angle: aim.angle - 1 }), false, busy)}
        <Text style={styles.txt}>{aim.angle}°</Text>
        {key("+", () => adjust({ ...aim, angle: aim.angle + 1 }), false, busy)}
        {key("−", () => adjust({ ...aim, power: aim.power - 1 }), false, busy)}
        <Text style={styles.txt}>{aim.power}%</Text>
        {key("+", () => adjust({ ...aim, power: aim.power + 1 }), false, busy)}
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
        {key(["LOW", "MED", "HIGH"][quality], () => {
          s.q = (quality + 1) % 3;
          setQuality(s.q);
        })}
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
            <View style={{ flexDirection: "row", gap: 6, flexWrap: "wrap", justifyContent: "center" }}>
              {items.map((item, i) => (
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
            <Text style={letter(17)}>{outOfBalls && shop !== 0 ? "Includes 1 ball • " : ""}{items[shop].desc}</Text>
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
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#1c1049ab",
  },
  offer: {
    borderRadius: 28,
    borderWidth: 4,
    borderColor: ink,
    backgroundColor: "#fff4da",
    padding: 12,
    alignItems: "center",
    gap: 7,
    maxWidth: "98%",
  },
  lens: {
    paddingHorizontal: 9,
    minWidth: 36,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: ink,
    borderRadius: 30,
    borderWidth: 1.5,
    borderColor: "#ffffffb0",
  },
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
    ...letter(14, "white"),
    maxWidth: "50%",
    backgroundColor: "#28194fe6",
    borderRadius: 22,
    paddingHorizontal: 14,
    paddingVertical: 5,
  },
});
