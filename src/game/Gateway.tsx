import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Image,
  View,
  Text,
  ScrollView,
  Platform,
  useWindowDimensions,
  Easing,
} from "react-native";
import { button, Tap, letter, ink, gold, mint, lilac, blue, pink } from "../ui";
import { line } from "./Hub";
import { Pop } from "./Party";
import type { Mode } from "./festival";
import type { Mode as Election } from "../election/model";
export function StudioIntro({ done }: { done: () => void }) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const run = Animated.timing(a, {
      toValue: 1,
      duration: 3000,
      easing: Easing.linear,
      useNativeDriver: Platform.OS !== "web",
    });
    run.start(({ finished }) => {
      if (finished) done();
    });
    return () => run.stop();
  }, []);
  const scale = a.interpolate({
    inputRange: [0, 0.2, 0.3, 0.88, 1],
    outputRange: [0.2, 2.7, 2.4, 2.5, 3.4],
  });
  const { width, height } = useWindowDimensions();
  const size = Math.min(width * 0.085, height * 0.158, 76);
  return (
    <View
      style={{
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#050505",
        gap: 12,
      }}
    >
      <Animated.Image
        source={require("../../assets/ui/thresherdevs-logo.png")}
        style={{
          width: size * 2.06,
          height: size * 2.06,
          transform: [
            { scale },
            {
              rotate: a.interpolate({
                inputRange: [0, 0.25, 1],
                outputRange: ["-85deg", "0deg", "0deg"],
              }),
            },
          ],
          opacity: a.interpolate({
            inputRange: [0, 0.13, 0.91, 1],
            outputRange: [0, 1, 1, 0],
          }),
        }}
      />
      <View style={{ flexDirection: "row" }}>
        {Array.from("<thresherdevs/>").map((letter, i) => {
          const from = 0.1 + i * 0.021;
          const opacity = a.interpolate({
            inputRange: [from, from + 0.115, 0.92, 1],
            outputRange: [0, 1, 1, 0],
            extrapolate: "clamp",
          });
          return (
            <Animated.Text
              key={i}
              style={{
                opacity,
                fontFamily: "Bricolage",
                fontSize: size,
                letterSpacing: -size * 0.04,
                color: i === 0 || i >= 13 ? "#39e3fd" : "white",
                transform: [
                  {
                    translateY: opacity.interpolate({
                      inputRange: [0, 1],
                      outputRange: [24, 0],
                    }),
                  },
                ],
              }}
            >
              {letter}
            </Animated.Text>
          );
        })}
      </View>
      <Animated.Text
        style={{
          fontFamily: "Bricolage",
          fontSize: size * 0.39,
          color: "#bdd4df",
          opacity: a.interpolate({
            inputRange: [0, 0.45, 0.61, 0.91, 1],
            outputRange: [0, 0, 1, 1, 0],
          }),
        }}
      >
        {"Built by <thresherdevs/>"}
      </Animated.Text>
    </View>
  );
}
const titles = [
  "Story",
  "Time Trials",
  "Campaign",
  "Political Race",
  "Blast Run",
] as const;
const covers = [
  require("../../assets/ui/mode0.png"),
  require("../../assets/ui/mode1.png"),
  require("../../assets/ui/mode3.png"),
  require("../../assets/ui/mode4.png"),
  require("../../assets/ui/mode2.png"),
];
const captions = [
  "The missing golden spoon",
  "Beat the clock",
  "Win the neighbourhood",
  "Race to Independence Square",
  "Every shot explodes",
];
export function Gateway({
  launch,
  shop,
  lab,
  settings,
  back,
  coins,
  index,
  setIndex,
}: {
  launch: (m: Mode | Election) => void;
  shop: () => void;
  lab: () => void;
  settings: () => void;
  back: () => void;
  coins: number;
  index: number;
  setIndex: (i: number) => void;
}) {
  const sc = useRef<ScrollView>(null);
  const { width: w, height: h } = useWindowDimensions();
  const width = Math.min(w * 0.43, Math.max(215, (h - 125) * 1.5)),
    step = width + 16;
  const [area, size] = useState(0);
  function go(i: number) {
    const n = Math.max(0, Math.min(4, i));
    setIndex(n);
    sc.current?.scrollTo({ x: n * step, animated: true });
  }
  useEffect(() => {
    if (area) sc.current?.scrollTo({ x: index * step, animated: false });
  }, [step, area]);
  return (
    <View
      onLayout={(e) => size(e.nativeEvent.layout.width)}
      style={{ flex: 1, paddingVertical: 6, gap: 6 }}
    >
      <View
        style={{
          ...line,
          justifyContent: "space-between",
          paddingHorizontal: 9,
        }}
      >
        {button("‹ Back", back, "white", 13)}
        <Text style={letter(w < 690 ? 16 : 23, "white")}>Choose a mode</Text>
        <View style={line}>
          {button("Ball lab", lab, blue, 13)}
          {button("Shop • " + coins, shop, gold, 13)}
          {button("Settings", settings, lilac, 13)}
        </View>
      </View>
      <ScrollView
        ref={sc}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={step}
        decelerationRate="fast"
        onMomentumScrollEnd={(e) =>
          setIndex(
            Math.max(
              0,
              Math.min(4, Math.round(e.nativeEvent.contentOffset.x / step)),
            ),
          )
        }
        contentContainerStyle={{
          paddingHorizontal: Math.max(0, (area - width) / 2),
          gap: 16,
          alignItems: "center",
        }}
      >
        {titles.map((name, i) => {
          const c = [gold, blue, mint, pink, lilac][i],
            height = Math.min(h - 131, width * 0.77);
          return (
            <Pop key={name} delay={i * 35}>
              <Tap
                onPress={() => {
                  setIndex(i);
                  launch(name);
                }}
                accessibilityLabel={name}
                style={{
                  width,
                  height,
                  backgroundColor: c,
                  borderRadius: 25,
                  borderBottomWidth: 5,
                  borderColor: "#002c3266",
                  overflow: "hidden",
                }}
              >
                <Image
                  source={covers[i]}
                  style={{
                    width: width - 10,
                    height: height - 69,
                    borderRadius: 21,
                    marginTop: 5,
                  }}
                />
                <Text
                  style={{
                    ...letter(12, "white"),
                    position: "absolute",
                    left: 13,
                    top: 12,
                    backgroundColor: ink,
                    paddingVertical: 4,
                    paddingHorizontal: 10,
                    borderRadius: 14,
                  }}
                >
                  0{i + 1}
                </Text>
                <View
                  style={{
                    ...line,
                    width: width - 24,
                    justifyContent: "space-between",
                    height: 57,
                  }}
                >
                  <View style={{ alignItems: "flex-start", flex: 1 }}>
                    <Text style={letter(width < 260 ? 18 : 22)}>{name}</Text>
                    <Text
                      numberOfLines={1}
                      adjustsFontSizeToFit
                      style={letter(12)}
                    >
                      {captions[i]}
                    </Text>
                  </View>
                  <Text
                    style={{
                      ...letter(24, "white"),
                      backgroundColor: ink,
                      width: 37,
                      height: 37,
                      lineHeight: 35,
                      borderRadius: 19,
                    }}
                  >
                    ›
                  </Text>
                </View>
              </Tap>
            </Pop>
          );
        })}
      </ScrollView>
      <View style={line}>
        {button("‹", () => go(index - 1), "white", 22, index === 0)}
        {titles.map((m, i) => (
          <View
            key={m}
            style={{
              width: i === index ? 25 : 9,
              height: 9,
              borderRadius: 9,
              backgroundColor: i === index ? gold : "#ffffff87",
            }}
          />
        ))}
        {button("›", () => go(index + 1), "white", 22, index === 4)}
      </View>
    </View>
  );
}
