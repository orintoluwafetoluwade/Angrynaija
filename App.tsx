import { warmSurfaces } from "./src/game/surfaces";
import { Wallet, CoinLayer } from "./src/game/Wallet";
import { Shop } from "./src/game/Shop";
import { Gateway, StudioIntro } from "./src/game/Gateway";
import Election from "./src/election/Election";
import type { Mode as ElectionMode } from "./src/election/model";
import {
  Mode,
  stageFor,
  defaults,
  standard,
  awards,
} from "./src/game/festival";
import {
  Cabinet,
  Settings,
  Stops,
  Stomp,
  Modes,
  veil,
  panel,
  line,
} from "./src/game/Hub";
import { BallLab, Store } from "./src/game/Studio";
import { useSoundtrack } from "./src/game/soundtrack";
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
import { Pop, Shower, stops } from "./src/game/Party";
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
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import { useAudioPlayer, setAudioModeAsync } from "expo-audio";
import GameScene from "./src/game/GameScene";

type Save = {
  lastGift?: number;
  funds: number;
  keys: number;
  prefs: typeof defaults;
  ball: typeof standard;
  claimed: string[];
  owned: string[];
  runs: Record<string, Record<number, number>>;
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
  funds: 500,
  keys: 0,
  prefs: defaults,
  ball: standard,
  claimed: [],
  owned: [],
  runs: {},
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
      | "shop"
      | "modes"
      | "story"
      | "build"
      | "pick"
      | "home"
      | "levels"
      | "game"
      | "result"
      | "lab"
    >("home"),
    [levelId, setLevelId] = useState(1),
    [won, setWon] = useState(false),
    [paused, setPaused] = useState(false),
    [resultReward, setResultReward] = useState<{
      score: number;
      bonus: number;
      coins: number;
      stars: number;
      shotsLeft: number;
      badges: string[];
    } | null>(null);
  const [intro, setIntro] = useState(true),
    [shopping, setShopping] = useState(false),
    [shopFrom, shopBack] = useState<"home" | "modes">("home"),
    [index, setIndex] = useState(0);
  const [election, setElection] = useState<ElectionMode>();
  const [mode, choose] = useState<Mode>("Story"),
    [settings, configure] = useState(false),
    [room, cabinet] = useState(false),
    [prize, showPrize] = useState(""),
    [confirm, restart] = useState(false),
    [timeout, expired] = useState(false),
    [note, notify] = useState("");
  const update = (p: Partial<typeof defaults>) =>
    setSave((old) => ({
      ...old,
      fpsChoice: p.counter ?? old.prefs.counter,
      prefs: { ...old.prefs, ...p },
    }));
  const musicEnabled = save.prefs.music,
    soundEnabled = save.prefs.sound;
  const active = React.useMemo(() => stageFor(mode, levelId), [mode, levelId]);
  const classic = mode === "Story",
    stars = classic ? save.stars : (save.runs[mode] ?? {}),
    unlocked = classic
      ? save.unlocked
      : Math.min(10, Object.keys(stars).length + 1);
  const pending = save.badges.filter((b) => !save.claimed.includes(b));
  useEffect(() => {
    if (!note) return;
    const t = setTimeout(() => notify(""), 2300);
    return () => clearTimeout(t);
  }, [note]);
  const store: Store = {
    owned: save.owned,
    coins: save.coins,
    buy: (item, price) => {
      if (save.coins < price) {
        notify("Not enough coins • " + price + " needed");
        return false;
      }
      setSave((old) =>
        old.owned.includes(item) || old.coins < price
          ? old
          : { ...old, coins: old.coins - price, owned: [...old.owned, item] },
      );
      notify(item + " unlocked!");
      return true;
    },
  };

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
    setPaused(false);
    setLevelId(id);
    setScreen("pick");
  };
  const [gameInstance, setGameInstance] = useState(0);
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

    tapPlayer.volume = 0.35;
    clearPlayer.volume = 0.55;
  }, []);
  useEffect(() => {
    if (!intro) return warmSurfaces();
  }, [intro]);
  const music = useSoundtrack(ready && musicEnabled);
  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((v) => {
        if (v) {
          const parsed = JSON.parse(v);
          setSave({
            ...initial,
            ...parsed,
            prefs: {
              ...defaults,
              ...parsed.prefs,
              counter: parsed.fpsChoice ?? true,
            },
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
    expired(false);
    restart(false);
    configure(false);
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
    if (save.prefs.vibrate)
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(
        () => {},
      );
  };
  const clear = (shotsLeft: number, gateScore = 0) => {
    if (won) return;
    setWon(true);
    playSfx(clearPlayer);
    if (save.prefs.vibrate)
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
        () => {},
      );
    setScreen("result");
    const firstClear = !stars[levelId];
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
    if (classic) {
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
    } else if (levelId === 10 && firstClear)
      newBadges.push(mode === "Time Trials" ? awards[4] : awards[5]);
    setResultReward({
      score,
      bonus,
      coins,
      stars: earnedStars,
      shotsLeft,
      badges: newBadges,
    });
    if (!classic) {
      setSave((old) => ({
        ...old,
        coins: old.coins + coins,
        runs: {
          ...old.runs,
          [mode]: {
            ...stars,
            [levelId]: Math.max(stars[levelId] ?? 0, earnedStars),
          },
        },
        badges: [...new Set([...old.badges, ...newBadges])],
      }));
      return;
    }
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
  };
  const [loaded, fontError] = useFonts({
    Bricolage: require("./assets/fonts/Bricolage.ttf"),
    Fredoka: require("./assets/fonts/Fredoka.ttf"),
    Lexend: require("./assets/fonts/Lexend.ttf"),
  });
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const w = width - insets.left - insets.right,
    h = height - insets.top - insets.bottom;
  const unit = Math.min(h, w * 0.55),
    t = Math.min(unit / 400, Math.max(0.48, (h - 130) / 255));

  const home = () => {
    setShopping(false);
    setPaused(false);
    setElection(undefined);
    configure(false);

    cabinet(false);
    setScreen("modes");
  };
  const sound = () => {
    update({ music: !musicEnabled });
  };
  const artSize = Math.min(w * 0.455, h * 0.939);
  const stage = (n: number) => String(n).padStart(2, "0");
  if (!ready || (!loaded && !fontError)) return <View style={styles.root} />;
  if (intro) return <StudioIntro done={() => setIntro(false)} />;
  const Frame = screen === "game" || election ? React.Fragment : Entrance;
  return (
    <CoinLayer value={save.coins} style={styles.root}>
      <StatusBar hidden />
      {screen !== "game" && <Skyline home={screen === "home"} />}
      <View
        style={{
          flex: 1,
          paddingRight:
            !election && ["modes", "levels", "result"].includes(screen)
              ? 60
              : 0,
        }}
      >
        <Frame key={election || screen}>
          {election ? (
            <Election
              trainingMusic={() => {
                if (musicEnabled) music.training();
              }}
              mode={election}
              wallet={{
                coins: save.coins,
                keys: save.keys,
                funds: save.funds,
              }}
              save={(wallet) => setSave((old) => ({ ...old, ...wallet }))}
              custom={save.custom}
              home={() => setElection(undefined)}
              settings={() => configure(true)}
              blocking={settings}
              options={save.prefs}
              sound={(kind) => {
                playSfx(
                  kind === "clear"
                    ? clearPlayer
                    : kind === "tap"
                      ? tapPlayer
                      : impacts.concrete,
                );
                if (save.prefs.vibrate && kind !== "tap")
                  Haptics.notificationAsync(
                    kind === "clear"
                      ? Haptics.NotificationFeedbackType.Success
                      : Haptics.NotificationFeedbackType.Warning,
                  ).catch(() => {});
              }}
            />
          ) : (
            <>
              {screen === "home" && (
                <>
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
                      <Pop delay={90}>
                        <Tap
                          accessibilityLabel="Play"
                          onPress={home}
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
                            <Text style={letter(23, "#00683c")}>Play Now</Text>
                          </View>
                        </Tap>
                      </Pop>
                      <Pop delay={165} style={line}>
                        {button("Settings", () => configure(true), blue, 16)}
                        {button(
                          "Top Up",
                          () => {
                            shopBack("home");
                            setScreen("shop");
                          },
                          gold,
                          16,
                        )}
                      </Pop>
                    </View>
                    <View
                      style={{
                        width: w * 0.5,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <View
                        style={{
                          width: artSize,
                          height: artSize,
                          justifyContent: "center",
                        }}
                      >
                        <Express width={artSize * 0.985} />
                        {[
                          [
                            require("./assets/ui/cup.png"),
                            0.018,
                            0.132,
                            0.178,
                            0.178,
                            -18,
                          ],
                          [
                            require("./assets/ui/pad.png"),
                            0.342,
                            0.741,
                            0.306,
                            0.211,
                            9,
                          ],
                          [
                            require("./assets/ui/bolt.png"),
                            0.457,
                            0.057,
                            0.12,
                            0.15,
                            13,
                          ],
                          [
                            require("./assets/ui/ball.png"),
                            0.827,
                            0.134,
                            0.157,
                            0.157,
                            24,
                          ],
                          [
                            require("./assets/ui/hn-coin.png"),
                            0.225,
                            0.066,
                            0.098,
                            0.098,
                            -16,
                          ],
                          [
                            require("./assets/ui/hn-coin.png"),
                            0.664,
                            0.857,
                            0.083,
                            0.083,
                            20,
                          ],
                        ].map(([img, x, y, dx, dy, angle], i) => (
                          <Pop
                            key={i}
                            delay={160 + 65 * i}
                            style={{
                              position: "absolute",
                              left: artSize * x,
                              top: artSize * y,
                            }}
                          >
                            <Image
                              source={img}
                              resizeMode="contain"
                              style={{
                                width: artSize * dx,
                                height: artSize * dy,
                                transform: [{ rotate: angle + "deg" }],
                              }}
                            />
                          </Pop>
                        ))}
                      </View>
                    </View>
                  </View>
                </>
              )}
              {screen === "shop" && (
                <Shop
                  store={store}
                  funds={save.funds}
                  keys={save.keys}
                  daily={Date.now() - (save.lastGift ?? 0) >= 86400000}
                  collect={() =>
                    setSave((old) =>
                      Date.now() - (old.lastGift ?? 0) < 86400000
                        ? old
                        : {
                            ...old,
                            lastGift: Date.now(),
                            coins: old.coins + 40,
                          },
                    )
                  }
                  exchange={(key) => {
                    const cost = key ? 20 : 30;
                    setSave((old) =>
                      old.coins < cost
                        ? old
                        : {
                            ...old,
                            coins: old.coins - cost,
                            keys: old.keys + Number(key),
                            funds: old.funds + (key ? 0 : 500),
                          },
                    );
                    playSfx(tapPlayer);
                  }}
                  lab={() => {
                    setShopping(true);
                    setScreen("lab");
                  }}
                  build={() => {
                    setShopping(true);
                    setScreen("build");
                  }}
                  back={() => {
                    setShopping(false);
                    setScreen(shopFrom);
                  }}
                />
              )}
              {screen === "modes" && (
                <Gateway
                  index={index}
                  setIndex={setIndex}
                  back={() => setScreen("home")}
                  settings={() => configure(true)}
                  shop={() => {
                    shopBack("modes");
                    setScreen("shop");
                  }}
                  lab={() => setScreen("lab")}
                  launch={(m) => {
                    if (m === "Political Race" || m === "Campaign")
                      setElection(m);
                    else {
                      choose(m);
                      setScreen("levels");
                    }
                  }}
                />
              )}
              {screen === "levels" && (
                <Stops
                  settings={() => configure(true)}
                  mode={mode}
                  choose={choose}
                  stars={stars}
                  unlocked={unlocked}
                  home={home}
                  open={chapter}
                />
              )}
              {screen === "lab" && (
                <BallLab
                  store={store}
                  back={shopping ? () => setScreen("shop") : home}
                  ball={save.ball}
                  save={(ball) => {
                    setSave((old) => ({ ...old, ball }));
                    home();
                    notify("Ball equipped");
                  }}
                />
              )}
              {screen === "build" && (
                <Builder
                  store={store}
                  value={save.custom ?? { look: original, name: "Player" }}
                  cancel={() => setScreen(shopping ? "shop" : "pick")}
                  save={(custom) => {
                    setSave((old) => ({ ...old, custom }));
                    select(3);
                    setScreen(shopping ? "shop" : "pick");
                  }}
                />
              )}
              {screen === "story" && !classic && (
                <View style={[styles.center, { flex: 1 }]}>
                  <Pop style={panel}>
                    <Text style={letter(16, "#5532a0")}>
                      {mode} • Stop {levelId}/10
                    </Text>
                    <Text style={letter(29)}>{active.title}</Text>
                    <Text style={[letter(17), { maxWidth: 450 }]}>
                      {active.subtitle}
                    </Text>
                    <Text style={letter(16)}>
                      {active.targets.length} boxes •{" "}
                      {active.seconds
                        ? active.seconds + " seconds"
                        : active.balls + " blast balls"}
                    </Text>
                    <View style={line}>
                      {button("Levels", () => setScreen("levels"), blue)}
                      {button("Let’s go!", () => pick(levelId), gold)}
                    </View>
                  </Pop>
                </View>
              )}
              {screen === "story" && classic && (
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
                    {classic ? stops[levelId - 1][0] : active.title}
                  </Text>
                  <Text style={letter(16 * t, "white")}>
                    {locations[active.id - 1]} • {active.balls} balls •{" "}
                    {obstructionLayers(active.id, active.targets.length)}{" "}
                    barrier layers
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
                          i === 3 && !save.custom
                            ? setScreen("build")
                            : select(i)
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
                              {
                                scale: pressed ? 0.88 : i === hero ? 1 : 0.92,
                              },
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
                      "Play as " +
                        (hero === 3 ? save.custom?.name : crew[hero].name),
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
                    options={save.prefs}
                    ball={save.ball}
                    settings={() => configure(true)}
                    onTimeout={() => {
                      expired(true);
                      fail();
                    }}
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
                    paused={paused || settings || confirm}
                    onClear={clear}
                    onFail={fail}
                    onReplay={() => restart(true)}
                    onImpact={(material) => {
                      playSfx(impacts[material]);
                      if (save.prefs.vibrate)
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

                        <Text style={letter(15)}>
                          Break the gates, then smash the lower frames to topple
                          the stack
                        </Text>
                        <View style={styles.row}>
                          {button(
                            musicEnabled ? "Music on" : "Music off",
                            sound,
                            lilac,
                          )}
                          {button(
                            soundEnabled ? "SFX on" : "SFX off",
                            () => update({ sound: !soundEnabled }),
                            blue,
                          )}
                        </View>
                        <View style={styles.row}>
                          {button("Home", home, pink)}
                          {button("Shooter", () => pick(levelId), gold)}
                          {button("Settings", () => configure(true), blue)}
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
                    <Text style={letter(17)}>
                      {!classic
                        ? won
                          ? mode + " • Stop " + levelId + " cleared"
                          : active.title
                        : won
                          ? levelId === 10
                            ? episodes[9].clue
                            : "Clue " +
                              levelId +
                              " • " +
                              episodes[levelId - 1].clue
                          : active.title}
                    </Text>
                    <Text style={letter(26 * t, "#6139c4")}>
                      {timeout
                        ? "Time’s up!"
                        : won && !classic
                          ? levelId === 10
                            ? "Festival complete!"
                            : "Route cleared!"
                          : won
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
                          {Array.from(
                            { length: resultReward.stars },
                            (_, i) => (
                              <Stomp index={i} key={i} />
                            ),
                          )}
                        </View>
                        {resultReward.bonus > 0 && (
                          <Text style={letter(19, "#8033ad")}>
                            One-ball clear! +{resultReward.bonus} points
                          </Text>
                        )}
                        <Text style={letter(19)}>
                          Score {resultReward.score} • +{resultReward.coins}{" "}
                          coins
                        </Text>
                        {resultReward.badges.length > 0 && (
                          <Text style={letter(14, "#087964")}>
                            {resultReward.badges.join("  •  ")}
                          </Text>
                        )}
                      </>
                    ) : (
                      <Text style={letter(16)}>
                        {timeout
                          ? "Restart the clock and try a lower shot."
                          : "Replay for free • " + save.coins + " coins"}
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
            </>
          )}
        </Frame>
      </View>
      {!election && ["home", "pick", "result"].includes(screen) && (
        <View
          pointerEvents="none"
          style={{ position: "absolute", left: 9, top: 7 }}
        >
          <Wallet small={w < 690 || h < 355} />
        </View>
      )}
      {!election && ["modes", "levels", "result"].includes(screen) && (
        <Tap
          accessibilityLabel="Trophy room"
          onPress={() => cabinet(true)}
          style={{
            position: "absolute",
            top: 6,
            right: 7,
            width: 50,
            height: 50,
            borderRadius: 25,
            backgroundColor: gold,
            justifyContent: "center",
          }}
        >
          <Image
            source={require("./assets/ui/cup.png")}
            style={{ width: 32, height: 32 }}
          />
          {!!pending.length && (
            <Text
              style={[
                letter(12, "white"),
                {
                  position: "absolute",
                  right: -9,
                  top: -9,
                  backgroundColor: "#c9003f",
                  width: 20,
                  lineHeight: 20,
                  borderRadius: 10,
                },
              ]}
            >
              {pending.length}
            </Text>
          )}
        </Tap>
      )}
      {!election &&
        pending.length > 0 &&
        ["result", "levels", "modes"].includes(screen) &&
        !room && (
          <Pop
            delay={screen === "result" ? 1250 : 300}
            style={{ position: "absolute", right: 7, top: 60 }}
          >
            {button(
              "Claim " + pending.length + " ★",
              () => cabinet(true),
              gold,
              13,
            )}
          </Pop>
        )}
      {!election && ["lab", "build", "story", "result"].includes(screen) && (
        <View style={{ position: "absolute", right: 6, bottom: 6 }}>
          {button("Home", home, mint, 13)}
        </View>
      )}
      {!!note && (
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            alignSelf: "center",
            bottom: 18,
            borderRadius: 25,
            padding: 14,
            backgroundColor: ink,
          }}
        >
          <Text style={letter(16, "white")}>{note}</Text>
        </View>
      )}
      {confirm && (
        <View style={veil}>
          <Pop style={panel}>
            <Text style={letter(25)}>Restart this round?</Text>
            <Text style={letter(15)}>
              Your shots and any active booster will reset.
            </Text>
            <View style={line}>
              {button("Keep playing", () => restart(false), mint)}
              {button("Restart", () => start(levelId), pink)}
            </View>
          </Pop>
        </View>
      )}
      {settings && (
        <Settings
          options={save.prefs}
          update={update}
          next={music.next}
          title={music.title}
          back={() => configure(false)}
        />
      )}
      {room && (
        <Cabinet
          badges={save.badges}
          claimed={save.claimed}
          back={() => cabinet(false)}
          claim={(a) => {
            if (!save.badges.includes(a)) return;
            setSave((old) =>
              old.claimed.includes(a)
                ? old
                : { ...old, claimed: [...old.claimed, a] },
            );
            playSfx(clearPlayer);
            showPrize(a);
          }}
        />
      )}
      {!!prize && (
        <View style={veil}>
          <Pop style={{ alignItems: "center", gap: 5 }}>
            <Text style={letter(26, "white")}>{prize}</Text>
            <Avatar
              rank={awards.indexOf(prize)}
              size={h * 0.64}
              look={
                hero === 3 && save.custom
                  ? save.custom.look
                  : { ...crew[hero], build: hero, style: hero }
              }
            />
            {button("Back to trophies", () => showPrize(""), gold)}
          </Pop>
          <Shower />
        </View>
      )}
    </CoinLayer>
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
