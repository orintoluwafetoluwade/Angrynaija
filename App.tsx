import { Pop, Route, Shower, stops } from "./src/game/Party";
import { locations } from "./src/game/locations";
import Builder, { Avatar, Custom } from "./src/game/Builder";
import { original } from "./src/game/crew";
import { Image } from "react-native";
const portraits = [
  require("./assets/crew/0.png"),
  require("./assets/crew/1.png"),
  require("./assets/crew/2.png"),
];
import { crew } from "./src/game/crew";
import { useFonts } from "expo-font";
import { ink, pink, gold, mint, lilac, blue, letter, button } from "./src/ui";
import React, { useEffect, useState } from "react";
import {
  View,
  ScrollView,
  Text,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  StatusBar,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import { useAudioPlayer, setAudioModeAsync } from "expo-audio";
import GameScene from "./src/game/GameScene";
import { LEVELS } from "./src/data/levels";

type Save = {
  custom?: Custom;
  unlocked: number;
  stars: Record<number, number>;
  best: Record<number, number>;
  coins: number;
  cleared: number[];
  badges: string[];
};
const KEY = "angry-naija-progress-v1";
const initial: Save = {
  unlocked: 1,
  stars: {},
  best: {},
  coins: 0,
  cleared: [],
  badges: [],
};
export default function App() {
  const [save, setSave] = useState<Save>(initial),
    [ready, setReady] = useState(false),
    [screen, setScreen] = useState<
      "build" | "pick" | "home" | "levels" | "game" | "result" | "rewards"
    >("home"),
    [levelId, setLevelId] = useState(1),
    [won, setWon] = useState(false),
    [paused, setPaused] = useState(false),
    [musicEnabled, setMusicEnabled] = useState(true),
    [soundEnabled, setSoundEnabled] = useState(true),
    [audioStarted, setAudioStarted] = useState(false),
    [resultReward, setResultReward] = useState<{
      score: number;
      bonus: number;
      coins: number;
      stars: number;
      shotsLeft: number;
      badges: string[];
    } | null>(null);
  const active = LEVELS[levelId - 1];
  const [hero, select] = useState(0);
  const pick = (id: number) => {
    setLevelId(id);
    setScreen("pick");
  };
  const [gameInstance, setGameInstance] = useState(0);
  const musicPlayer = useAudioPlayer(
    require("./assets/audio/naija-groove.wav"),
  );
  const tapPlayer = useAudioPlayer(require("./assets/audio/ui-tap.wav"));
  const clearPlayer = useAudioPlayer(require("./assets/audio/level-clear.wav"));
  const impacts = {
    cardboard: useAudioPlayer(require("./assets/audio/wood.wav")),
    concrete: useAudioPlayer(require("./assets/audio/steel.wav")),
    plastic: useAudioPlayer(require("./assets/audio/brick.wav")),
  };
  const playSfx = (player: typeof tapPlayer) => {
    if (!soundEnabled) return;
    try {
      void player
        .seekTo(0)
        .then(() => player.play())
        .catch(() => {});
    } catch {}
  };
  useEffect(() => {
    void setAudioModeAsync({
      playsInSilentMode: true,
      interruptionMode: "mixWithOthers",
    }).catch(() => {});
    musicPlayer.loop = true;
    musicPlayer.volume = 0.24;
    tapPlayer.volume = 0.35;
    clearPlayer.volume = 0.55;
  }, []);
  useEffect(() => {
    if (audioStarted && musicEnabled && !paused && screen !== "result") {
      musicPlayer.play();
    } else {
      musicPlayer.pause();
    }
  }, [audioStarted, musicEnabled, paused, screen]);
  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((v) => {
        if (v) {
          const parsed = JSON.parse(v);
          setSave({
            ...initial,
            ...parsed,
            coins: parsed.coins || 0,
            cleared: parsed.cleared || [],
            badges: parsed.badges || [],
          });
        }
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);
  useEffect(() => {
    if (ready) AsyncStorage.setItem(KEY, JSON.stringify(save)).catch(() => {});
  }, [save, ready]);
  const start = (id: number) => {
    setAudioStarted(true);
    setGameInstance((v) => v + 1);
    setLevelId(id);
    setWon(false);
    setPaused(false);
    setResultReward(null);
    setScreen("game");
  };
  const fail = () => {
    if (won) return;
    setWon(false);
    setResultReward(null);
    setScreen("result");
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(
      () => {},
    );
  };
  const clear = (shotsLeft: number) => {
    if (won) return;
    setWon(true);
    playSfx(clearPlayer);
    setScreen("result");
    const firstClear = !save.cleared.includes(levelId);
    const completedCount = save.cleared.length + (firstClear ? 1 : 0);
    const earnedStars = shotsLeft > 0 ? 3 : 2;
    const bonus = shotsLeft === active.balls - 1 ? 500 : 0;
    const score =
      bonus + active.targets.length * 100 + levelId * 1000 + shotsLeft * 250;
    const coins = (firstClear ? 100 + levelId * 10 : 25) + shotsLeft * 15;
    const newBadges: string[] = [];
    if (completedCount >= 1 && !save.badges.includes("FIRST WIN"))
      newBadges.push("FIRST WIN");
    if (completedCount >= 5 && !save.badges.includes("HALFWAY HERO"))
      newBadges.push("HALFWAY HERO");
    if (completedCount >= 10 && !save.badges.includes("NAIJA CHAMPION"))
      newBadges.push("NAIJA CHAMPION");
    const totalStars =
      Object.values(save.stars).reduce((sum, value) => sum + value, 0) +
      Math.max(0, earnedStars - (save.stars[levelId] || 0));
    if (totalStars >= 15 && !save.badges.includes("STAR COLLECTOR"))
      newBadges.push("STAR COLLECTOR");
    setResultReward({
      score,
      bonus,
      coins,
      stars: earnedStars,
      shotsLeft,
      badges: newBadges,
    });
    setSave((old) => ({
      ...old,
      unlocked: Math.max(old.unlocked, Math.min(10, levelId + 1)),
      stars: {
        ...old.stars,
        [levelId]: Math.max(old.stars[levelId] || 0, earnedStars),
      },
      best: { ...old.best, [levelId]: Math.max(old.best[levelId] || 0, score) },
      coins: old.coins + coins,
      cleared: firstClear ? [...old.cleared, levelId] : old.cleared,
      badges: [...new Set([...old.badges, ...newBadges])],
    }));
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
      () => {},
    );
  };
  const [loaded, fontError] = useFonts({
    Lilita: require("@expo-google-fonts/lilita-one/400Regular/LilitaOne_400Regular.ttf"),
  });
  const { width: w, height: h } = useWindowDimensions();
  const unit = Math.min(h, w * 0.55),
    t = unit / 400;
  const colors = [gold, mint, pink, blue, lilac];
  const home = () => {
    setPaused(false);
    setScreen("home");
  };
  const sound = () => {
    setAudioStarted(true);
    setMusicEnabled(!musicEnabled);
  };
  const stage = (n: number) => String(n).padStart(2, "0");
  if (!ready || (!loaded && !fontError)) return <View style={styles.root} />;
  return (
    <View style={styles.root}>
      <StatusBar hidden />
      {screen !== "game" && (
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          <View
            style={{
              position: "absolute",
              right: "10%",
              top: "8%",
              width: unit * 0.59,
              height: unit * 0.59,
              borderRadius: 500,
              backgroundColor: "#fff082",
              borderColor: "#ffffff55",
              borderWidth: 12,
            }}
          />
          {Array.from({ length: 21 }, (_, i) => (
            <View
              key={i}
              style={{
                position: "absolute",
                left: (i * w) / 20 - 10,
                bottom: -22,
                width: w * 0.06,
                height: h * (0.19 + 0.15 * Math.sin(17 * i)),
                borderRadius: 11,
                backgroundColor: i % 2 ? "#1eaccc" : "#29c6cf",
              }}
            >
              <View
                style={{
                  margin: 9,
                  height: 9,
                  borderRadius: 4,
                  backgroundColor: "#96e6de",
                }}
              />
            </View>
          ))}
          {[0, 1, 2, 3].map((i) => (
            <View
              key={i}
              style={{
                position: "absolute",
                width: w * 0.55,
                height: h * 0.48,
                bottom: -h * (0.27 + (i % 2) * 0.06),
                left: w * (i * 0.32 - 0.23),
                borderRadius: 400,
                backgroundColor: i % 2 ? "#04b897" : "#55e59a",
              }}
            />
          ))}
          {Array.from({ length: 13 }, (_, i) => (
            <Text
              key={i}
              style={[
                letter(14 + (i % 4) * 6, "#ffffffa8"),
                {
                  position: "absolute",
                  left: (((i * 7) % 13) * w) / 13,
                  top: (((i * 3) % 11) * h) / 14,
                },
              ]}
            >
              ✦
            </Text>
          ))}
        </View>
      )}
      {screen === "home" && (
        <>
          <View
            style={[styles.row, { position: "absolute", top: 10, right: 20 }]}
          >
            {button(musicEnabled ? "Music on" : "Music off", sound, lilac, 15)}
            {button(
              soundEnabled ? "SFX on" : "SFX off",
              () => setSoundEnabled(!soundEnabled),
              blue,
              15,
            )}
          </View>
          <View style={[styles.row, { flex: 1, gap: w * 0.09 }]}>
            <View style={styles.center}>
              <View
                style={{
                  transform: [{ rotate: "-6deg" }],
                  marginBottom: 14 * t,
                }}
              >
                {["ANGRY", "NAIJA"].map((v, i) => (
                  <View key={v} style={{ height: t * 82 }}>
                    {[
                      [0, 6],
                      [4, 2],
                      [-4, 2],
                      [0, -3],
                      [0, 0],
                    ].map(([x, y], j) => (
                      <Text
                        key={j}
                        style={[
                          letter(
                            91 * t,
                            j === 4 ? (i ? gold : "#fff9db") : ink,
                          ),
                          {
                            lineHeight: 99 * t,
                            position: j === 4 ? "relative" : "absolute",
                            left: x,
                            top: y,
                            letterSpacing: -2,
                          },
                        ]}
                      >
                        {v}
                      </Text>
                    ))}
                  </View>
                ))}
              </View>
              <Text style={letter(17 * t)}>
                Owambe Express • 10 stops to the party!
              </Text>
              {button("PLAY   ▶", () => pick(save.unlocked), gold, 26 * t)}
              <View style={styles.row}>
                {button("Levels", () => setScreen("levels"), mint)}
                {button("Rewards", () => setScreen("rewards"), pink)}
              </View>
            </View>
            <Pop>
              <Mascot size={unit * 0.55} />
            </Pop>
          </View>
        </>
      )}
      {(screen === "levels" || screen === "rewards") && (
        <View
          style={{ flex: 1, paddingHorizontal: w * 0.04, paddingVertical: 10 }}
        >
          <View style={[styles.row, { justifyContent: "space-between" }]}>
            {button("‹ Home", home, lilac)}
            <Text style={letter(32 * t)}>
              {screen === "levels" ? "Owambe Express" : "Trophy room"}
            </Text>
            {button(
              "★  " + save.coins,
              () => setScreen(screen === "levels" ? "rewards" : "levels"),
              gold,
            )}
          </View>
          {screen === "levels" && (
            <Text style={letter(16 * t)}>
              Fill the danfo and bring the party to Independence Square! •{" "}
              {save.cleared.length}/10 stops
            </Text>
          )}
          <ScrollView
            contentContainerStyle={[
              styles.row,
              { flexWrap: "wrap", paddingVertical: 12, gap: 8 },
            ]}
          >
            {screen === "levels"
              ? LEVELS.map((l, i) => {
                  const locked = l.id > save.unlocked;
                  return (
                    <Pressable
                      key={i}
                      disabled={locked}
                      onPress={() => pick(l.id)}
                      style={[
                        styles.card,
                        {
                          width: "18%",
                          paddingHorizontal: 5,
                          height: Math.max(102, unit * 0.3),
                          backgroundColor: locked
                            ? [
                                "#ffe6a1",
                                "#aeffe9",
                                "#ffc7d8",
                                "#bbecff",
                                "#e1cbff",
                              ][i % 5]
                            : colors[i % 5],
                        },
                      ]}
                    >
                      <Text style={letter(25 * t, locked ? "#74659a" : ink)}>
                        {stage(l.id)}
                      </Text>
                      <Text style={letter(Math.min(16, w / 58))}>
                        {l.title}
                        {"\n"}
                        {l.balls} balls
                      </Text>
                      <Text style={letter(14, locked ? "#756991" : "#713184")}>
                        {save.cleared.includes(l.id)
                          ? stops[i][2] +
                            "  " +
                            "★".repeat(save.stars[l.id] || 0)
                          : locked
                            ? "Locked"
                            : "★".repeat(save.stars[l.id] || 0) +
                              "☆".repeat(3 - (save.stars[l.id] || 0))}
                      </Text>
                    </Pressable>
                  );
                })
              : [
                  "FIRST WIN",
                  "HALFWAY HERO",
                  "NAIJA CHAMPION",
                  "STAR COLLECTOR",
                ].map((b, i) => (
                  <View
                    key={b}
                    style={[
                      styles.card,
                      {
                        width: "44%",
                        height: unit * 0.32,
                        backgroundColor: colors[i],
                      },
                    ]}
                  >
                    <Text style={letter(21 * t)}>
                      {save.badges.includes(b) ? "★ " : ""}
                      {b}
                    </Text>
                    <Text style={letter(16 * t)}>
                      {save.badges.includes(b)
                        ? "Earned!"
                        : [
                            "Clear one level",
                            "Clear five levels",
                            "Clear all ten levels",
                            "Earn 15 stars",
                          ][i]}
                    </Text>
                  </View>
                ))}
          </ScrollView>
        </View>
      )}
      {screen === "build" && (
        <Builder
          value={save.custom ?? { look: original, name: "Player" }}
          cancel={() => setScreen("pick")}
          save={(custom) => {
            setSave((old) => ({ ...old, custom }));
            select(3);
            setScreen("pick");
          }}
        />
      )}
      {screen === "pick" && (
        <View style={[styles.center, { flex: 1 }]}>
          <Text style={letter(26 * t)}>
            Stop {stage(levelId)} • Choose your shooter
          </Text>
          <Text style={[letter(16 * t), { maxWidth: "96%" }]}>
            {stops[levelId - 1][0]}
          </Text>
          <Text style={letter(18 * t)}>
            {locations[active.id - 1]} • {active.balls} balls • {save.coins}{" "}
            coins
          </Text>
          <View style={styles.row}>
            {[
              ...crew,
              {
                name: save.custom?.name ?? "Create",
                kind: "Custom",
                card: "#dbbaff",
              },
            ].map((c, i) => (
              <Pressable
                key={i}
                onPress={() =>
                  i === 3 && !save.custom ? setScreen("build") : select(i)
                }
                style={[
                  styles.card,
                  {
                    width: unit * 0.412,
                    height: unit * 0.47,
                    backgroundColor: c.card,
                    borderColor: i === hero ? "#7432ce" : ink,
                    borderWidth: i === hero ? 6 : 2,
                    transform: [{ scale: i === hero ? 1 : 0.92 }],
                  },
                ]}
              >
                {i < 3 ? (
                  <Image
                    source={portraits[i]}
                    style={{
                      width: unit * 0.277,
                      height: unit * 0.277,
                      borderRadius: 20,
                    }}
                  />
                ) : save.custom ? (
                  <Avatar look={save.custom.look} size={unit * 0.277} />
                ) : (
                  <Text style={letter(unit * 0.212)}>+</Text>
                )}
                <Text numberOfLines={1} style={letter(21 * t)}>
                  {c.name}
                </Text>
                <Text style={letter(15 * t)}>{c.kind}</Text>
              </Pressable>
            ))}
          </View>
          <View style={styles.row}>
            {button("Home", home, lilac)}
            {button(
              save.custom ? "Edit shooter" : "Build shooter",
              () => setScreen("build"),
              pink,
            )}
            {button(
              "Play as " + (hero === 3 ? save.custom?.name : crew[hero].name),
              () => start(levelId),
              gold,
              20,
            )}
          </View>
        </View>
      )}
      {screen === "game" && (
        <View style={{ flex: 1, backgroundColor: ink, paddingHorizontal: 8 }}>
          <View style={[styles.row, { height: 53, paddingHorizontal: 6 }]}>
            <Text style={letter(20, gold)}>{stage(levelId)}</Text>
            <Text style={letter(18, "white")}>{active.title}</Text>
            <Text
              numberOfLines={2}
              style={[letter(13, "#bcecff"), { flex: 1 }]}
            >
              {locations[levelId - 1]}
              {"\n"}Cardboard 1 HP • Plastic 2 • Concrete 3
            </Text>
            {button("↻", () => start(levelId), mint, 18)}
            {button("Pause", () => setPaused(true), gold)}
          </View>
          <GameScene
            key={gameInstance}
            level={active}
            hero={hero}
            custom={hero === 3 ? save.custom : undefined}
            coins={save.coins}
            spend={(cost) =>
              setSave((old) => ({ ...old, coins: old.coins - cost }))
            }
            sound={soundEnabled}
            paused={paused}
            onClear={clear}
            onFail={fail}
            onReplay={() => start(levelId)}
            onImpact={(material) => {
              playSfx(impacts[material]);
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(
                () => {},
              );
            }}
          />
          {paused && (
            <View
              style={[
                StyleSheet.absoluteFill,
                styles.center,
                { backgroundColor: "#251247b8" },
              ]}
            >
              <View style={[styles.card, { padding: 18, gap: 12 }]}>
                <Text style={letter(16)}>{active.subtitle}</Text>
                <Route cleared={save.cleared} />
                <Text style={letter(15)}>
                  Cardboard 1 HP • Plastic 2 HP • Concrete 3 HP
                </Text>
                <View style={styles.row}>
                  {button(
                    musicEnabled ? "Music on" : "Music off",
                    sound,
                    lilac,
                  )}
                  {button(
                    soundEnabled ? "SFX on" : "SFX off",
                    () => setSoundEnabled(!soundEnabled),
                    blue,
                  )}
                </View>
                <View style={styles.row}>
                  {button("Home", home, pink)}
                  {button("Shooter", () => pick(levelId), gold)}
                  {button("Resume", () => setPaused(false))}
                </View>
              </View>
            </View>
          )}
        </View>
      )}
      {screen === "result" && (
        <View style={[styles.center, { flex: 1 }]}>
          <Pop
            style={[
              styles.card,
              {
                padding: h < 370 ? 6 : 12,
                gap: h < 370 ? 1 : 4,
                maxWidth: "98%",
              },
            ]}
          >
            <Route cleared={save.cleared} />
            <Text style={letter(17)}>
              {won ? stops[levelId - 1][1] : active.title}
            </Text>
            <Text style={letter(45 * t, "#7f36c6")}>
              {won
                ? levelId === 10
                  ? "Party time!"
                  : "Nice one!"
                : "Out of shots!"}
            </Text>
            {won && resultReward ? (
              <>
                <View style={styles.row}>
                  {Array.from({ length: resultReward.stars }, (_, i) => (
                    <Pop key={i} delay={180 + i * 140}>
                      <Text style={letter(34 * t, "#f69610")}>★</Text>
                    </Pop>
                  ))}
                </View>
                {resultReward.bonus > 0 && (
                  <Text style={letter(19, "#8033ad")}>
                    One-ball clear! +{resultReward.bonus} points
                  </Text>
                )}
                <Text style={letter(19)}>
                  Score {resultReward.score} • +{resultReward.coins} coins
                </Text>
                {resultReward.badges.length > 0 && (
                  <Text style={letter(14, "#087964")}>
                    {resultReward.badges.join("  •  ")}
                  </Text>
                )}
              </>
            ) : (
              <Text style={letter(16)}>
                Not enough coins ({save.coins}) • Replay for free.
              </Text>
            )}
            <View style={styles.row}>
              {button("Levels", () => setScreen("levels"), lilac)}
              {button("Replay", () => start(levelId), pink)}
              {won &&
                button(
                  levelId < 10 ? "Next level" : "Home",
                  levelId < 10 ? () => pick(levelId + 1) : home,
                  gold,
                )}
            </View>
          </Pop>
          {won && <Shower />}
        </View>
      )}
    </View>
  );
}
function Mascot({ size: d }: { size: number }) {
  return (
    <View style={{ transform: [{ rotate: "9deg" }], marginTop: 30 }}>
      <View
        style={{
          width: d,
          height: d,
          backgroundColor: "#09cc91",
          borderRadius: d,
          borderColor: ink,
          borderWidth: 6,
          borderBottomWidth: 14,
          overflow: "hidden",
        }}
      >
        <View style={{ height: "31%", backgroundColor: "#6df2ab" }} />
        <View style={{ height: "35%", backgroundColor: "#fff9dd" }} />
        <View
          style={{
            position: "absolute",
            top: "32%",
            left: "13%",
            flexDirection: "row",
          }}
        >
          {[-1, 1].map((a) => (
            <View
              key={a}
              style={{
                width: d * 0.32,
                height: d * 0.31,
                borderRadius: d,
                backgroundColor: "white",
                borderWidth: 4,
                borderColor: ink,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <View
                style={{
                  width: d * 0.13,
                  height: d * 0.17,
                  borderRadius: d,
                  backgroundColor: ink,
                  left: -a * d * 0.038,
                }}
              >
                <View
                  style={{
                    margin: 4,
                    height: d * 0.048,
                    width: d * 0.048,
                    borderRadius: d,
                    backgroundColor: "white",
                  }}
                />
              </View>
              <View
                style={{
                  position: "absolute",
                  top: -3,
                  width: d * 0.37,
                  height: d * 0.082,
                  borderRadius: d,
                  backgroundColor: ink,
                  transform: [{ rotate: -a * 21 + "deg" }],
                }}
              />
            </View>
          ))}
        </View>
        <View
          style={{
            position: "absolute",
            bottom: "12%",
            left: "38%",
            width: "24%",
            height: "13%",
            backgroundColor: ink,
            borderBottomLeftRadius: 50,
            borderBottomRightRadius: 50,
            transform: [{ rotate: "-9deg" }],
          }}
        />
      </View>
      <Text
        style={[
          letter(d * 0.35, "white"),
          { position: "absolute", top: -d * 0.14, left: -d * 0.05 },
        ]}
      >
        ✦
      </Text>
    </View>
  );
}
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#52d9fa", overflow: "hidden" },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  center: { alignItems: "center", justifyContent: "center", gap: 8 },
  card: {
    borderRadius: 28,
    borderWidth: 3,
    borderBottomWidth: 7,
    borderColor: ink,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff5d3",
    gap: 4,
  },
});
