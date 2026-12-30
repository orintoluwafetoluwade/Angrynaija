import { Entrance, Express, Skyline, Wordmark } from "./src/Arcade";
import {
  SafeAreaProvider,
  SafeAreaView,
  initialWindowMetrics,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import StoryCard from "./src/game/StoryCard";
import { episodes } from "./src/game/story";
import { obstructionLayers } from "./src/game/barriers";
import { Pop, Route, Shower, stops } from "./src/game/Party";
import { locations } from "./src/game/locations";
import Builder, { Avatar, Custom } from "./src/game/Builder";
import { original } from "./src/game/crew";
const portraits = [
  require("./assets/crew/0.png"),
  require("./assets/crew/1.png"),
  require("./assets/crew/2.png"),
];
import { crew } from "./src/game/crew";
import { useFonts } from "expo-font";
import {
  ink,
  pink,
  gold,
  mint,
  field,
  lilac,
  blue,
  letter,
  button,
  Tap,
  Mark,
} from "./src/ui";
import React, { useEffect, useState } from "react";
import {
  View,
  ScrollView,
  Image,
  Text,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  StatusBar,
  Platform,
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
  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <SafeAreaView style={{ flex: 1, backgroundColor: ink }}>
        <GameApp />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
function GameApp() {
  const [save, setSave] = useState<Save>(initial),
    [ready, setReady] = useState(false),
    [screen, setScreen] = useState<
      | "story"
      | "build"
      | "pick"
      | "home"
      | "levels"
      | "game"
      | "result"
      | "rewards"
    >("home"),
    [levelId, setLevelId] = useState(1),
    [won, setWon] = useState(false),
    [paused, setPaused] = useState(false),
    [musicEnabled, setMusicEnabled] = useState(true),
    [soundEnabled, setSoundEnabled] = useState(true),
    [musicPlaying, setMusicPlaying] = useState(false),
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
  const [page, setPage] = useState(1);
  const [guess, setGuess] = useState<number>();
  const chapter = (id: number) => {
    playSfx(tapPlayer);
    setLevelId(id);
    setPage(id);
    setGuess(undefined);
    setScreen("story");
  };
  const pick = (id: number) => {
    setLevelId(id);
    setScreen("pick");
  };
  const [gameInstance, setGameInstance] = useState(0);
  const musicPlayer = useAudioPlayer(require("./assets/audio/danfo-dash.mp3"));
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
    musicPlayer.volume = 0.36;
    tapPlayer.volume = 0.35;
    clearPlayer.volume = 0.55;
  }, []);
  const shouldPlay = ready && musicEnabled && !paused && screen !== "result";
  useEffect(() => {
    const listener = musicPlayer.addListener(
      "playbackStatusUpdate",
      (status) => {
        setMusicPlaying(status.playing);
      },
    );
    return () => listener.remove();
  }, [musicPlayer]);
  useEffect(() => {
    if (shouldPlay) musicPlayer.play();
    else musicPlayer.pause();
  }, [musicPlayer, shouldPlay]);
  // Browsers may require a user gesture before the first audible play.
  useEffect(() => {
    if (Platform.OS !== "web" || !shouldPlay || musicPlaying) return;
    const unlock = () => musicPlayer.play();
    window.addEventListener("click", unlock);
    window.addEventListener("keydown", unlock);
    return () => {
      window.removeEventListener("click", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, [musicPlayer, shouldPlay, musicPlaying]);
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
  const clear = (shotsLeft: number, gateScore = 0) => {
    if (won) return;
    setWon(true);
    playSfx(clearPlayer);
    setScreen("result");
    const firstClear = !save.cleared.includes(levelId);
    const completedCount = save.cleared.length + (firstClear ? 1 : 0);
    const earnedStars = shotsLeft > 0 ? 3 : 2;
    const bonus = shotsLeft === active.balls - 1 ? 500 : 0;
    const score =
      gateScore +
      bonus +
      active.targets.length * 100 +
      levelId * 1000 +
      shotsLeft * 250;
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
    Fredoka: require("./assets/fonts/Fredoka.ttf"),
    Lexend: require("./assets/fonts/Lexend.ttf"),
  });
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const w = width - insets.left - insets.right,
    h = height - insets.top - insets.bottom;
  const unit = Math.min(h, w * 0.55),
    t = Math.min(unit / 400, Math.max(0.48, (h - 130) / 255));
  const colors = [gold, mint, pink, blue, lilac];
  const home = () => {
    setPaused(false);
    setScreen("home");
  };
  const sound = () => {
    setMusicEnabled(!musicEnabled);
  };
  const stage = (n: number) => String(n).padStart(2, "0");
  if (!ready || (!loaded && !fontError)) return <View style={styles.root} />;
  return (
    <View style={styles.root}>
      <StatusBar hidden />
      {screen !== "game" && <Skyline home={screen === "home"} />}
      <Entrance key={screen}>
        {screen === "home" && (
          <>
            <View
              style={[
                styles.row,
                { position: "absolute", top: 10, right: 20, zIndex: 2 },
              ]}
            >
              {button(
                musicPlaying
                  ? "♫ Playing"
                  : musicEnabled
                    ? "Play music"
                    : "Music off",
                () => {
                  if (musicPlaying) setMusicEnabled(false);
                  else {
                    setMusicEnabled(true);
                    musicPlayer.play();
                  }
                },
                musicPlaying ? "#004729" : "#6834d1",
                15,
                false,
                "white",
              )}
              {button(
                soundEnabled ? "SFX on" : "SFX off",
                () => setSoundEnabled(!soundEnabled),
                "#144cc5",
                15,
                false,
                "white",
              )}
            </View>
            <View style={[styles.row, { flex: 1, gap: 0 }]}>
              <View
                style={{
                  alignItems: "center",
                  width: w * 0.49,
                  gap: Math.max(3, 7 * t),
                }}
              >
                <Pop>
                  <Wordmark size={Math.min(w * 0.102, 81 * t)} />
                </Pop>
                <Text style={letter(Math.min(19, 17 * t), "white")}>
                  The Missing Golden Spoon
                </Text>
                <Pop delay={90}>
                  <Tap
                    accessibilityLabel="Play"
                    onPress={() => chapter(save.unlocked)}
                    style={{
                      width: Math.min(w * 0.405, h * 0.82),
                      height: Math.max(49, 54 * t),
                      borderRadius: 80,
                      backgroundColor: "white",
                      borderBottomWidth: 4,
                      borderColor: "#ffcb2d",
                      justifyContent: "center",
                    }}
                  >
                    <View style={styles.row}>
                      <Mark name="play" color="#00683c" />
                      <Text style={letter(23, "#00683c")}>Play now</Text>
                    </View>
                  </Tap>
                </Pop>
                <Pop delay={165} style={styles.row}>
                  {["Levels", "Rewards"].map((title, i) => (
                    <Tap
                      key={title}
                      onPress={() => setScreen(i ? "rewards" : "levels")}
                      style={{
                        backgroundColor: i ? "#bb1663" : "#2635bc",
                        borderBottomWidth: 3,
                        borderColor: "#00000033",
                        borderRadius: 60,
                        width: Math.min(w * 0.405, h * 0.82) / 2 - 4,
                        height: 48,
                        justifyContent: "center",
                      }}
                    >
                      <View style={styles.row}>
                        <Image
                          accessible={false}
                          source={
                            i
                              ? require("./assets/ui/cup.png")
                              : require("./assets/ui/levels.png")
                          }
                          style={{ width: 21, height: 21 }}
                        />
                        <Text style={letter(Math.min(18, w * 0.022), "white")}>
                          {title}
                        </Text>
                      </View>{" "}
                    </Tap>
                  ))}
                </Pop>
              </View>
              <View
                style={{
                  width: w * 0.51,
                  alignItems: "center",
                  paddingTop: h * 0.12,
                }}
              >
                <Express width={Math.min(w * 0.49, h * 1.02)} />
              </View>
            </View>
          </>
        )}
        {(screen === "levels" || screen === "rewards") && (
          <View
            style={{
              flex: 1,
              paddingHorizontal: w * 0.04,
              paddingVertical: 10,
            }}
          >
            <View style={[styles.row, { justifyContent: "space-between" }]}>
              {button("‹ Home", home, lilac)}
              <Text style={letter(29 * t, "white")}>
                {screen === "levels" ? "Owambe Express" : "Trophy room"}
              </Text>
              {button(
                "★  " + save.coins,
                () => setScreen(screen === "levels" ? "rewards" : "levels"),
                gold,
              )}
            </View>
            {screen === "levels" && (
              <Text style={letter(16 * t, "white")}>
                Follow the clues and find Mama Bisi’s golden spoon! •{" "}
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
                        onPress={() => chapter(l.id)}
                        style={({ pressed }) => [
                          styles.card,
                          { transform: [{ scale: pressed ? 0.96 : 1 }] },
                          {
                            width: "18%",
                            borderColor:
                              l.id === save.unlocked ? ink : "#18171519",
                            paddingHorizontal: 5,
                            height: Math.max(102, unit * 0.3),
                            backgroundColor: locked
                              ? [
                                  "#ffc5e4",
                                  "#b6eaff",
                                  "#d4c6ff",
                                  "#ffec9f",
                                  "#bcf6df",
                                ][i % 5]
                              : colors[i % 5],
                          },
                        ]}
                      >
                        <Text style={letter(25 * t, ink)}>{stage(l.id)}</Text>
                        <Text style={letter(Math.min(16, w / 58))}>
                          {l.title}
                          {"\n"}
                          {l.balls} balls
                        </Text>
                        <Text
                          style={letter(14, locked ? "#49444c" : "#713184")}
                        >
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
                      <Text style={letter(19 * t)}>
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
        {screen === "story" && (
          <StoryCard
            key={page}
            id={page}
            portraits={portraits}
            back={home}
            previous={() => {
              playSfx(tapPlayer);
              setPage(page - 1);
            }}
            go={(choice) => {
              playSfx(tapPlayer);
              if (page < levelId) {
                setPage(page + 1);
                return;
              }
              setGuess(choice);
              pick(levelId);
            }}
          />
        )}
        {screen === "pick" && (
          <View style={[styles.center, { flex: 1 }]}>
            <Text style={letter(24 * t, "white")}>
              Stop {stage(levelId)} • Choose your shooter
            </Text>
            <Text style={[letter(16 * t, "white"), { maxWidth: "96%" }]}>
              {stops[levelId - 1][0]}
            </Text>
            <Text style={letter(16 * t, "white")}>
              {locations[active.id - 1]} • {active.balls} balls •{" "}
              {obstructionLayers(active.id, active.targets.length)} barrier
              layers • {save.coins} coins
            </Text>
            <View style={styles.row}>
              {[
                ...crew,
                {
                  name: save.custom?.name ?? "Create",
                  kind: "Custom",
                  card: "#cbb3ff",
                },
              ].map((c, i) => (
                <Pressable
                  key={i}
                  onPress={() =>
                    i === 3 && !save.custom ? setScreen("build") : select(i)
                  }
                  style={({ pressed }) => [
                    styles.card,
                    {
                      width: Math.min(unit * 0.412, w * 0.224),
                      height: unit * 0.47,
                      backgroundColor: c.card,
                      borderColor: i === hero ? ink : "#1617151a",
                      borderWidth: i === hero ? 5 : 3,
                      transform: [
                        { scale: pressed ? 0.88 : i === hero ? 1 : 0.92 },
                      ],
                    },
                  ]}
                >
                  {i < 3 ? (
                    <Avatar
                      look={{
                        skin: crew[i].skin,
                        shirt: crew[i].shirt,
                        style: i,
                        build: i,
                      }}
                      size={unit * 0.277}
                    />
                  ) : save.custom ? (
                    <Avatar look={save.custom.look} size={unit * 0.277} />
                  ) : (
                    <Text style={letter(unit * 0.212)}>+</Text>
                  )}
                  <Text numberOfLines={1} style={letter(19 * t)}>
                    {c.name}
                  </Text>
                  <Text style={letter(14 * t)}>{c.kind}</Text>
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
          <View style={{ flex: 1, backgroundColor: "#101c20" }}>
            <GameScene
              onPause={() => setPaused(true)}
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
                Haptics.impactAsync(
                  material === "concrete"
                    ? Haptics.ImpactFeedbackStyle.Heavy
                    : material === "plastic"
                      ? Haptics.ImpactFeedbackStyle.Medium
                      : Haptics.ImpactFeedbackStyle.Light,
                ).catch(() => {});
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
                <Pop
                  style={[
                    styles.card,
                    {
                      padding: h < 360 ? 8 : 16,
                      gap: h < 360 ? 4 : 9,
                      maxWidth: "95%",
                    },
                  ]}
                >
                  <Text style={letter(23, "#593ac6")}>Paused</Text>
                  <Text style={letter(16)}>{active.subtitle}</Text>
                  <Route cleared={save.cleared} />
                  <Text style={letter(15)}>
                    Break the gates, then smash the lower frames to topple the
                    stack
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
                </Pop>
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
                  maxWidth: "94%",
                },
              ]}
            >
              <Route cleared={save.cleared} />
              <Text style={letter(17)}>
                {won
                  ? levelId === 10
                    ? episodes[9].clue
                    : "Clue " + levelId + " • " + episodes[levelId - 1].clue
                  : active.title}
              </Text>
              <Text style={letter(26 * t, "#6139c4")}>
                {won
                  ? levelId === 10
                    ? guess === 1
                      ? "You sabi!"
                      : guess === undefined
                        ? "Spoon found!"
                        : "Na back seat!"
                    : stops[levelId - 1][1]
                  : "Out of shots!"}
              </Text>
              {won && resultReward ? (
                <>
                  <View style={styles.row}>
                    {Array.from({ length: resultReward.stars }, (_, i) => (
                      <Pop key={i} delay={180 + i * 140}>
                        <Text style={letter(34 * t, "#e87c13")}>★</Text>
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
                    levelId < 10 ? () => chapter(levelId + 1) : home,
                    gold,
                  )}
              </View>
            </Pop>
            {won && <Shower />}
          </View>
        )}
      </Entrance>
    </View>
  );
}
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: field, overflow: "hidden" },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  center: { alignItems: "center", justifyContent: "center", gap: 6 },
  card: {
    borderRadius: 28,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: "#18171525",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fffef5",
    gap: 4,
  },
});
