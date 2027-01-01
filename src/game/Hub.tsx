import { Wallet } from "./Wallet";
import { native } from "./Record";
import React, { useRef, useEffect } from "react";
import {
  Animated,
  Easing,
  ScrollView,
  Text,
  View,
  Image,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import { Mode, modes, stageFor, Options, awards, needs } from "./festival";
import { letter, button, Tap, ink, blue, gold, mint, pink, lilac } from "../ui";
import { Pop } from "./Party";
export const line = {
  flexDirection: "row" as const,
  alignItems: "center" as const,
  justifyContent: "center" as const,
  gap: 6,
};
export const veil = {
  position: "absolute" as const,
  left: 0,
  top: 0,
  bottom: 0,
  right: 0,
  backgroundColor: "#041c28dc",
  alignItems: "center" as const,
  justifyContent: "center" as const,
};
export const panel = {
  padding: 14,
  borderRadius: 26,
  backgroundColor: "#fffbea",
  gap: 8,
  alignItems: "center" as const,
  maxWidth: "96%" as const,
};
export function Modes({
  mode,
  choose,
}: {
  mode: Mode;
  choose: (m: Mode) => void;
}) {
  return (
    <View style={{ ...line, gap: 3 }}>
      {modes.map((m, i) => (
        <Tap
          key={m}
          onPress={() => choose(m)}
          style={{
            backgroundColor: m === mode ? gold : "#053e36",
            height: 48,
            borderRadius: 26,
            paddingHorizontal: 10,
            justifyContent: "center",
          }}
        >
          <Text style={letter(13, m === mode ? ink : "white")}>{m}</Text>
        </Tap>
      ))}
    </View>
  );
}
export function Stops({
  settings,
  mode,
  choose,
  stars,
  unlocked,
  home,
  open,
}: {
  mode: Mode;
  choose: (m: Mode) => void;
  stars: Record<number, number>;
  settings: () => void;
  unlocked: number;
  home: () => void;
  open: (id: number) => void;
}) {
  const { height } = useWindowDimensions();
  return (
    <View style={{ flex: 1, paddingVertical: 6, paddingLeft: 10, gap: 6 }}>
      <View style={{ ...line, justifyContent: "space-between" }}>
        {button("‹ Home", home, "white", 14)}
        <Modes mode={mode} choose={choose} />
        {button("Settings", settings, blue, 13)}
      </View>
      <View style={line}>
        <Wallet small />
        <Text style={letter(height < 360 ? 15 : 18, "white")}>
          {mode === "Story"
            ? "Owambe Express  •  Find the golden spoon"
            : mode === "Time Trials"
              ? "Beat the clock  •  The missing drum"
              : "Blast Run  •  Every shot explodes"}
        </Text>
      </View>
      <ScrollView
        contentContainerStyle={{
          ...line,
          flexWrap: "wrap",
          paddingVertical: 3,
        }}
      >
        {Array.from({ length: 10 }, (_, i) => {
          const l = stageFor(mode, i + 1),
            locked = l.id > unlocked;
          const bg = [
            gold,
            blue,
            pink,
            mint,
            lilac,
            pink,
            lilac,
            gold,
            blue,
            mint,
          ][i];
          return (
            <Pop key={mode + i} delay={i * 35} style={{ width: "18.8%" }}>
              <Tap
                disabled={locked}
                onPress={() => open(l.id)}
                style={{
                  backgroundColor: bg,
                  height: Math.max(118, (height - 118) * 0.47),
                  justifyContent: "center",
                  borderRadius: 23,
                  borderBottomWidth: 5,
                  borderColor: "#0002",
                  borderWidth: 2,
                }}
              >
                <View style={{ ...line, gap: 5 }}>
                  <View
                    style={{
                      paddingHorizontal: 9,
                      paddingVertical: 2,
                      backgroundColor: ink,
                      borderRadius: 22,
                    }}
                  >
                    <Text style={letter(16, "white")}>
                      {String(l.id).padStart(2, "0")}
                    </Text>
                  </View>
                  {stars[l.id] ? (
                    <Text style={letter(15)}>{"★".repeat(stars[l.id])}</Text>
                  ) : (
                    <Text style={letter(12)}>
                      {locked ? "Locked" : "▶ Play"}
                    </Text>
                  )}
                </View>
                <Text
                  numberOfLines={2}
                  style={[
                    letter(14),
                    { height: 37, marginTop: 4, maxWidth: "96%" },
                  ]}
                >
                  {l.title.replace("Blast • ", "")}
                </Text>
                <View
                  style={{
                    backgroundColor: "#ffffffa8",
                    paddingHorizontal: 7,
                    paddingVertical: 4,
                    borderRadius: 20,
                  }}
                >
                  <Text style={letter(12)}>
                    {l.seconds ? l.seconds + "s • " : l.balls + " shots • "}
                    {l.targets.length} boxes
                  </Text>
                </View>
              </Tap>
            </Pop>
          );
        })}
      </ScrollView>
    </View>
  );
}
export function Cabinet({
  badges,
  claimed,
  claim,
  back,
}: {
  badges: string[];
  claimed: string[];
  claim: (b: string) => void;
  back: () => void;
}) {
  return (
    <View style={veil}>
      <ScrollView
        contentContainerStyle={{ alignItems: "center", padding: 12, gap: 9 }}
      >
        <View style={line}>
          {button("Close", back, "white")}
          <Text style={letter(27, "white")}>
            Trophy room {claimed.length}/6
          </Text>
        </View>
        <View style={{ ...line, flexWrap: "wrap" }}>
          {awards.map((a, i) => (
            <View
              key={a}
              style={{
                ...panel,
                width: "30%",
                padding: 8,
                backgroundColor: [gold, mint, lilac, pink, blue, "#ffb877"][i],
              }}
            >
              <View style={line}>
                <Image
                  source={require("../../assets/ui/cup.png")}
                  style={{ width: 22, height: 22 }}
                />
                <Text style={letter(13)}>{a}</Text>
              </View>
              <Text style={letter(12)}>{needs[i]}</Text>
              {button(
                claimed.includes(a)
                  ? "View trophy"
                  : badges.includes(a)
                    ? "Claim"
                    : "Locked",
                () => claim(a),
                ink,
                14,
                !badges.includes(a),
              )}
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}
export function Stomp({ index }: { index: number }) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const anim = Animated.sequence([
      Animated.delay(200 + index * 350),
      Animated.timing(a, {
        toValue: 1,
        duration: 270,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(a, { toValue: 1.3, friction: 4, useNativeDriver: true }),
    ]);
    anim.start();
    return () => anim.stop();
  }, []);
  return (
    <Animated.Text
      style={{
        fontSize: 49,
        color: "#ffba00",
        textShadowColor: "#a64c00",
        textShadowOffset: { width: 0, height: 3 },
        opacity: a.interpolate({
          inputRange: [0, 0.1],
          outputRange: [0, 1],
          extrapolate: "clamp",
        }),
        transform: [
          {
            translateY: a.interpolate({
              inputRange: [0, 1, 1.3],
              outputRange: [-115, 6, 0],
            }),
          },
          {
            scale: a.interpolate({
              inputRange: [0, 1, 1.3],
              outputRange: [3, 0.63, 1],
            }),
          },
        ],
      }}
    >
      ★
    </Animated.Text>
  );
}
export function Settings({
  options: o,
  update,
  back,
  next,
  title,
}: {
  options: Options;
  update: (p: Partial<Options>) => void;
  back: () => void;
  next: () => void;
  title: string;
}) {
  return (
    <View style={veil}>
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: "center",
          paddingVertical: 10,
        }}
      >
        <Pop style={panel}>
          <View style={line}>
            <Text style={letter(24)}>Game settings</Text>
            {button("Done", back, gold)}
          </View>
          <View style={line}>
            <Text style={letter(15)}>Graphics</Text>
            {["Low", "Medium", "High"].map((v, i) => (
              <View key={v}>
                {button(
                  v,
                  () => update({ quality: i }),
                  o.quality === i ? mint : lilac,
                  14,
                )}
              </View>
            ))}
          </View>
          <View style={line}>
            <Text style={letter(15)}>FPS limit</Text>
            {[30, 60, 90, 120]
              .filter((n) => n <= 60 || n <= (native?.maxRate() ?? 120) + 1)
              .map((v) => (
                <View key={v}>
                  {button(
                    String(v),
                    () => update({ fps: v }),
                    o.fps === v ? mint : blue,
                    14,
                  )}
                </View>
              ))}
          </View>
          <Text style={letter(12)}>
            FPS is capped by your display and device.{" "}
            {native
              ? native.supportsAudio?.()
                ? "Allow audio to record game sound."
                : "Install the latest APK for REC audio."
              : "Share tab audio to include game sound."}
          </Text>
          <View style={{ ...line, flexWrap: "wrap" }}>
            {(["counter", "vibrate", "music", "sound"] as const).map((k, i) => (
              <View key={k}>
                {button(
                  ["FPS", "Haptics", "Music", "SFX"][i] +
                    (o[k] ? " on" : " off"),
                  () => update({ [k]: !o[k] }),
                  o[k] ? mint : pink,
                  13,
                )}
              </View>
            ))}
          </View>
          <View style={line}>
            <Text style={letter(14)}>{title}</Text>
            {button("Next track", next, gold, 14)}
          </View>
        </Pop>
      </ScrollView>
    </View>
  );
}
