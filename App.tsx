import React, { useEffect, useState } from "react";
import {
  View,
  ScrollView,
  Text,
  Pressable,
  StyleSheet,
  Dimensions,
  StatusBar,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import { useAudioPlayer, setAudioModeAsync } from "expo-audio";
import GameScene from "./src/game/GameScene";
import { LEVELS } from "./src/data/levels";

type Save = {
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
const W = Dimensions.get("window").width;
export default function App() {
  const [save, setSave] = useState<Save>(initial),
    [ready, setReady] = useState(false),
    [screen, setScreen] = useState<
      "home" | "levels" | "game" | "result" | "rewards"
    >("home"),
    [levelId, setLevelId] = useState(1),
    [won, setWon] = useState(false),
    [paused, setPaused] = useState(false),
    [musicEnabled, setMusicEnabled] = useState(true),
    [soundEnabled, setSoundEnabled] = useState(true),
    [audioStarted, setAudioStarted] = useState(false),
    [resultReward, setResultReward] = useState<{
      score: number;
      coins: number;
      stars: number;
      shotsLeft: number;
      badges: string[];
    } | null>(null);
  const active = LEVELS[levelId - 1];
  const [gameInstance, setGameInstance] = useState(0);
  const musicPlayer = useAudioPlayer(
    require("./assets/audio/naija-groove.wav"),
  );
  const tapPlayer = useAudioPlayer(require("./assets/audio/ui-tap.wav"));
  const clearPlayer = useAudioPlayer(require("./assets/audio/level-clear.wav"));
  const impacts = {
    wood: useAudioPlayer(require("./assets/audio/wood.wav")),
    steel: useAudioPlayer(require("./assets/audio/steel.wav")),
    brick: useAudioPlayer(require("./assets/audio/brick.wav")),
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
    const score =
      active.targets.length * 100 + levelId * 1000 + shotsLeft * 250;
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
      earnedStars;
    if (totalStars >= 15 && !save.badges.includes("STAR COLLECTOR"))
      newBadges.push("STAR COLLECTOR");
    setResultReward({
      score,
      coins,
      stars: earnedStars,
      shotsLeft,
      badges: newBadges,
    });
    setSave((old) => ({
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
  if (!ready)
    return (
      <View style={styles.loading}>
        <Text style={styles.brand}>ANGRY NAIJA</Text>
        <Text style={styles.muted}>Getting the game ready…</Text>
      </View>
    );
  return (
    <View style={styles.root}>
      <StatusBar hidden />
      {screen === "home" && (
        <View style={styles.home}>
          <View style={styles.sun} />
          <Text style={styles.kicker}>AN ARCADE PUZZLE ADVENTURE</Text>
          <Text style={styles.logo}>
            ANGRY{"\n"}
            <Text style={styles.logoAccent}>NAIJA</Text>
          </Text>
          <Text style={styles.tagline}>
            Knock down the problems. Build a better tomorrow.
          </Text>
          <View style={styles.homeArt}>
            <View style={styles.homeBlock}>
              <Text style={styles.homeBlockText}>NO FOOD</Text>
            </View>
            <View style={[styles.homeBlock, styles.homeBlock2]}>
              <Text style={styles.homeBlockText}>NO POWER</Text>
            </View>
            <View style={[styles.homeBlock, styles.homeBlock3]}>
              <Text style={styles.homeBlockText}>NO JOBS</Text>
            </View>
            <Text style={styles.ballArt}>●</Text>
          </View>
          {pill(
            "PLAY NOW",
            () => {
              setAudioStarted(true);
              setScreen("levels");
            },
            true,
          )}
          <View
            style={{
              flexDirection: "row",
              gap: 10,
              marginTop: 12,
              alignSelf: "flex-start",
            }}
          >
            {pill("★ REWARDS  " + save.coins + " COINS", () =>
              setScreen("rewards"),
            )}
          </View>
          <View
            style={{
              flexDirection: "row",
              gap: 10,
              marginTop: 12,
              alignSelf: "flex-start",
            }}
          >
            {pill("♫ MUSIC " + (musicEnabled ? "ON" : "OFF"), () => {
              setAudioStarted(true);
              setMusicEnabled((v) => !v);
            })}
            {pill("♪ SFX " + (soundEnabled ? "ON" : "OFF"), () =>
              setSoundEnabled((v) => !v),
            )}
          </View>
          <Text style={styles.footer}>
            10 CHALLENGES • OFFLINE PLAY • LOCAL SAVES
          </Text>
        </View>
      )}
      {screen === "levels" && (
        <View style={styles.levelScreen}>
          <View style={styles.topRow}>
            <Text style={styles.sectionTitle}>CHOOSE YOUR CHALLENGE</Text>
            {pill("♫ " + (musicEnabled ? "ON" : "OFF"), () => {
              setAudioStarted(true);
              setMusicEnabled((v) => !v);
            })}
            {pill("♪ " + (soundEnabled ? "SFX ON" : "SFX OFF"), () =>
              setSoundEnabled((v) => !v),
            )}
            {pill("← BACK", () => setScreen("home"))}
          </View>
          <Text style={styles.muted}>
            Clear each structure to unlock the next level. • ★ {save.coins}{" "}
            WAHALA COINS
          </Text>
          <ScrollView contentContainerStyle={styles.levelGrid}>
            {LEVELS.map((l) => (
              <Pressable
                key={l.id}
                disabled={l.id > save.unlocked}
                onPress={() => start(l.id)}
                style={[
                  styles.levelCard,
                  l.id > save.unlocked && styles.locked,
                ]}
              >
                <Text style={styles.levelNum}>
                  LEVEL {String(l.id).padStart(2, "0")}
                </Text>
                <Text style={styles.levelName}>{l.title}</Text>
                <Text style={styles.levelStars}>
                  {"★".repeat(save.stars[l.id] || 0)}
                  {"☆".repeat(3 - (save.stars[l.id] || 0))}
                </Text>
                {l.id > save.unlocked && (
                  <Text style={styles.lockText}>LOCKED</Text>
                )}
              </Pressable>
            ))}
          </ScrollView>
          <Text style={styles.footer}>
            YOUR PROGRESS IS SAVED ON THIS DEVICE
          </Text>
        </View>
      )}
      {screen === "rewards" && (
        <View style={styles.rewardScreen}>
          <View style={styles.topRow}>
            <Text style={styles.sectionTitle}>YOUR REWARDS</Text>
            {pill("← BACK", () => setScreen("home"))}
          </View>
          <View style={styles.wallet}>
            <Text style={styles.walletLabel}>WAHALA COINS</Text>
            <Text style={styles.walletValue}>★ {save.coins}</Text>
            <Text style={styles.muted}>
              Earn coins by completing challenges and reaching milestones.
            </Text>
          </View>
          <Text style={styles.rewardHeading}>ACHIEVEMENTS</Text>
          <View style={styles.badgeGrid}>
            {[
              {
                id: "FIRST WIN",
                desc: "Complete your first challenge",
                icon: "🏁",
              },
              {
                id: "HALFWAY HERO",
                desc: "Complete five challenges",
                icon: "🌟",
              },
              {
                id: "STAR COLLECTOR",
                desc: "Earn fifteen level stars",
                icon: "⭐",
              },
              {
                id: "NAIJA CHAMPION",
                desc: "Complete all ten challenges",
                icon: "🏆",
              },
            ].map((b) => (
              <View
                key={b.id}
                style={[
                  styles.badgeCard,
                  !save.badges.includes(b.id) && styles.badgeLocked,
                ]}
              >
                <Text style={styles.badgeIcon}>
                  {save.badges.includes(b.id) ? b.icon : "🔒"}
                </Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.badgeTitle}>{b.id}</Text>
                  <Text style={styles.badgeDesc}>{b.desc}</Text>
                </View>
                <Text style={styles.badgeState}>
                  {save.badges.includes(b.id) ? "EARNED" : "LOCKED"}
                </Text>
              </View>
            ))}
          </View>
          <Text style={styles.rewardHeading}>LEVEL RECORDS</Text>
          <Text style={styles.muted}>
            {save.cleared.length}/10 challenges cleared •{" "}
            {Object.values(save.stars).reduce((a, b) => a + b, 0)} stars earned
          </Text>
          <View style={styles.records}>
            {LEVELS.filter((l) => save.best[l.id]).map((l) => (
              <View key={l.id} style={styles.recordRow}>
                <Text style={styles.recordLevel}>
                  LEVEL {String(l.id).padStart(2, "0")} · {l.title}
                </Text>
                <Text style={styles.recordScore}>
                  {save.best[l.id].toLocaleString()} PTS
                </Text>
              </View>
            ))}
          </View>
          {pill("BACK TO LEVELS", () => setScreen("levels"), true)}
        </View>
      )}
      {screen === "game" && (
        <View style={styles.game}>
          <View style={styles.gameTop}>
            <View>
              <Text style={styles.levelEyebrow}>
                LEVEL {String(active.id).padStart(2, "0")}
              </Text>
              <Text style={styles.gameTitle}>{active.title}</Text>
            </View>
            <Text numberOfLines={2} style={[styles.bottomTip, { flex: 1 }]}>
              {active.subtitle}
            </Text>
            {pill("↻", () => start(levelId))}
            {pill("♫", () => {
              setAudioStarted(true);
              setMusicEnabled((v) => !v);
            })}
            {pill("♪", () => setSoundEnabled((v) => !v))}
            {pill(paused ? "RESUME" : "PAUSE", () => setPaused(!paused))}
          </View>
          <View style={styles.sceneWrap}>
            <GameScene
              key={gameInstance}
              level={active}
              paused={paused}
              onClear={clear}
              onFail={fail}
              onImpact={(material) => {
                playSfx(impacts[material]);
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(
                  () => {},
                );
              }}
            />
            {paused && (
              <View style={styles.pauseOverlay}>
                <Text style={styles.pauseTitle}>PAUSED</Text>
                {pill("RESUME", () => setPaused(false), true)}
                {pill("RESTART LEVEL", () => start(levelId))}
                {pill("LEVELS", () => setScreen("levels"))}
              </View>
            )}
          </View>
        </View>
      )}
      {screen === "result" && (
        <View style={styles.result}>
          {won ? (
            <>
              <Text style={styles.resultKicker}>CHALLENGE CLEARED</Text>
              <Text style={styles.resultTitle}>NICE ONE!</Text>
              <Text style={styles.resultStars}>
                {"★".repeat(resultReward?.stars || 1)}
                {"☆".repeat(3 - (resultReward?.stars || 1))}
              </Text>
              <Text style={styles.resultDesc}>
                {active.title} structure knocked down.
              </Text>
              <Text style={styles.resultStat}>
                SCORE {resultReward?.score || 0} • +{resultReward?.coins || 0}{" "}
                WAHALA COINS
              </Text>
              {resultReward?.badges.map((b) => (
                <Text key={b} style={styles.newBadge}>
                  🏆 NEW BADGE: {b}
                </Text>
              ))}
              <Text style={styles.resultDesc}>
                {resultReward?.shotsLeft || 0} unused shots · efficiency bonus
                included
              </Text>
              <Text style={styles.resultDesc}>
                Level progress saved on this device.
              </Text>
              {pill(
                levelId < 10 ? "NEXT LEVEL" : "PLAY AGAIN",
                () => start(levelId < 10 ? levelId + 1 : 1),
                true,
              )}
            </>
          ) : (
            <>
              <Text style={styles.resultKicker}>OUT OF SHOTS</Text>
              <Text style={styles.resultTitle}>TRY AGAIN</Text>
              <Text style={styles.resultDesc}>
                There are still issues standing. Give this challenge another go.
              </Text>
              {pill("RETRY LEVEL", () => start(levelId), true)}
            </>
          )}
          {pill("LEVEL SELECT", () => setScreen("levels"))}
        </View>
      )}
    </View>
  );
}
function pill(label: string, onPress: () => void, primary = false) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.button, primary && styles.primary]}
    >
      <Text style={[styles.buttonText, primary && styles.primaryText]}>
        {label}
      </Text>
    </Pressable>
  );
}
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#101A27" },
  rewardScreen: {
    flex: 1,
    paddingHorizontal: 26,
    paddingTop: 24,
    paddingBottom: 18,
    backgroundColor: "#122238",
  },
  wallet: {
    backgroundColor: "#1C3046",
    borderRadius: 18,
    padding: 22,
    marginTop: 22,
    borderWidth: 1,
    borderColor: "#43566B",
  },
  walletLabel: {
    color: "#E5B34A",
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 2,
  },
  walletValue: {
    color: "#F7C65B",
    fontSize: 42,
    fontWeight: "900",
    marginTop: 5,
  },
  rewardHeading: {
    color: "#F5F0E7",
    fontSize: 15,
    fontWeight: "900",
    letterSpacing: 1.5,
    marginTop: 22,
    marginBottom: 10,
  },
  badgeGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  badgeCard: {
    width: "31%",
    minWidth: 180,
    backgroundColor: "#20364C",
    borderRadius: 12,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: "#52677A",
  },
  badgeLocked: { opacity: 0.48 },
  badgeIcon: { fontSize: 24 },
  badgeTitle: { color: "#F5F0E7", fontWeight: "900", fontSize: 10 },
  badgeDesc: { color: "#A9B7C7", fontSize: 9, marginTop: 4 },
  badgeState: { color: "#F1B642", fontSize: 8, fontWeight: "900" },
  records: { marginTop: 8, gap: 6, maxHeight: 105 },
  recordRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#1C3046",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  recordLevel: { color: "#D6E0E9", fontSize: 10, fontWeight: "700" },
  recordScore: { color: "#F1B642", fontSize: 10, fontWeight: "900" },
  newBadge: { color: "#F6CB67", fontSize: 11, fontWeight: "900", marginTop: 8 },
  loading: {
    flex: 1,
    backgroundColor: "#101A27",
    alignItems: "center",
    justifyContent: "center",
  },
  brand: {
    color: "#F4B942",
    fontWeight: "900",
    fontSize: 24,
    letterSpacing: 4,
  },
  muted: { color: "#A9B7C7", fontSize: 13, marginTop: 8 },
  home: {
    flex: 1,
    backgroundColor: "#122238",
    paddingHorizontal: 32,
    justifyContent: "center",
    overflow: "hidden",
  },
  sun: {
    position: "absolute",
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: "#F2B84B",
    opacity: 0.13,
    right: -80,
    top: -90,
  },
  kicker: {
    color: "#E5B34A",
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 3,
  },
  logo: {
    color: "#F5F0E7",
    fontSize: 64,
    fontWeight: "900",
    lineHeight: 61,
    letterSpacing: -3,
    marginTop: 10,
  },
  logoAccent: { color: "#F1B642" },
  tagline: { color: "#C8D2DF", fontSize: 15, marginTop: 10, maxWidth: 360 },
  homeArt: {
    position: "absolute",
    right: 42,
    top: "25%",
    width: W * 0.38,
    height: 200,
    alignItems: "center",
    justifyContent: "center",
  },
  homeBlock: {
    width: 126,
    height: 48,
    backgroundColor: "#D77D42",
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    transform: [{ rotate: "-8deg" }],
    borderWidth: 2,
    borderColor: "#F4C28E",
  },
  homeBlock2: {
    backgroundColor: "#438EB1",
    marginTop: 5,
    transform: [{ rotate: "5deg" }],
  },
  homeBlock3: {
    backgroundColor: "#9B6C9E",
    marginTop: 5,
    transform: [{ rotate: "-3deg" }],
  },
  homeBlockText: {
    fontWeight: "900",
    fontSize: 13,
    color: "white",
    letterSpacing: 1,
  },
  ballArt: {
    fontSize: 44,
    color: "#F4B942",
    position: "absolute",
    right: 0,
    bottom: 0,
  },
  button: {
    backgroundColor: "#25374C",
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#3D536A",
  },
  primary: {
    backgroundColor: "#F1B642",
    borderColor: "#F1B642",
    alignSelf: "flex-start",
    paddingHorizontal: 34,
    marginTop: 22,
  },
  buttonText: {
    color: "#F2F5F8",
    fontWeight: "900",
    fontSize: 11,
    letterSpacing: 1,
  },
  primaryText: { color: "#182435", fontSize: 13 },
  footer: {
    color: "#718398",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.7,
    marginTop: 28,
  },
  levelScreen: {
    flex: 1,
    paddingHorizontal: 26,
    paddingTop: 20,
    paddingBottom: 16,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: "900",
    color: "#F5F0E7",
    letterSpacing: -0.5,
  },
  levelGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 24 },
  levelCard: {
    width: "18.5%",
    minWidth: 125,
    backgroundColor: "#1C2D40",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#34485D",
    padding: 13,
    minHeight: 106,
  },
  locked: { opacity: 0.38 },
  levelNum: {
    fontSize: 9,
    color: "#E7B54C",
    fontWeight: "900",
    letterSpacing: 1.4,
  },
  levelName: {
    fontSize: 15,
    color: "#F6F2E9",
    fontWeight: "900",
    marginTop: 8,
  },
  levelStars: { color: "#F1B642", fontSize: 15, marginTop: 8 },
  lockText: {
    position: "absolute",
    right: 10,
    top: 10,
    fontSize: 8,
    color: "#A9B7C7",
    fontWeight: "900",
  },
  game: { flex: 1, backgroundColor: "#101A27" },
  gameTop: {
    height: 54,
    paddingHorizontal: 22,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  levelEyebrow: {
    fontSize: 9,
    color: "#F0B746",
    fontWeight: "900",
    letterSpacing: 1.5,
  },
  gameTitle: { fontSize: 19, color: "#F6F0E5", fontWeight: "900" },
  ballCounter: { marginLeft: "auto", alignItems: "center", marginRight: 8 },
  ballCount: { color: "#F4B942", fontSize: 25, fontWeight: "900" },
  ballCaption: {
    fontSize: 8,
    color: "#9BAFC2",
    fontWeight: "900",
    letterSpacing: 1,
  },
  sceneWrap: { flex: 1, overflow: "hidden" },
  objective: {
    position: "absolute",
    top: 10,
    left: 14,
    backgroundColor: "#142538D9",
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 10,
    maxWidth: 260,
  },
  objectiveTitle: {
    color: "#F0B746",
    fontSize: 8,
    fontWeight: "900",
    letterSpacing: 1.5,
  },
  objectiveText: {
    color: "#F6F2E9",
    fontSize: 11,
    fontWeight: "700",
    marginTop: 3,
  },
  dragHint: {
    position: "absolute",
    bottom: 9,
    left: 0,
    right: 0,
    alignItems: "center",
  },
  dragHintText: {
    color: "#142538",
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1.4,
    backgroundColor: "#FFFFFFB8",
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: 20,
  },
  gameBottom: {
    height: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
  },
  bottomTip: { fontSize: 10, color: "#9FB0C0" },
  pauseOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#0C1726DD",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },
  pauseTitle: {
    fontSize: 32,
    color: "#F5F0E7",
    fontWeight: "900",
    marginBottom: 8,
  },
  result: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#122238",
  },
  resultKicker: {
    color: "#E5B34A",
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 3,
  },
  resultTitle: {
    color: "#F5F0E7",
    fontSize: 54,
    fontWeight: "900",
    marginTop: 8,
  },
  resultStars: { color: "#F1B642", fontSize: 38, marginTop: 10 },
  resultDesc: { color: "#B7C5D4", fontSize: 14, marginTop: 10 },
  resultStat: {
    color: "#F1B642",
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 2,
    marginTop: 14,
  },
});
