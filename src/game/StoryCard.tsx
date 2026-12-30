import React, { useRef, useEffect } from "react";
import {
  Animated,
  Easing,
  View,
  Text,
  Image,
  StyleSheet,
  ImageSourcePropType,
  useWindowDimensions,
  ScrollView,
} from "react-native";
import { episodes, guesses } from "./story";
import { Pop, Danfo } from "./Party";
import { crew } from "./crew";
import { locations } from "./locations";
import { gold, ink, mint, pink, blue, letter, button } from "../ui";

function Spoon({ size: d }: { size: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence(
        [1, 0].map((toValue) =>
          Animated.timing(v, {
            toValue,
            duration: 1150,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ),
      ),
    );
    loop.start();
    return () => loop.stop();
  }, []);
  return (
    <View
      style={{
        width: d,
        height: d,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {Array.from({ length: 12 }, (_, i) => (
        <View
          key={i}
          style={{
            position: "absolute",
            height: d * 0.98,
            width: d * 0.09,
            borderRadius: 40,
            backgroundColor: "#ffffff21",
            transform: [{ rotate: i * 15 + "deg" }],
          }}
        />
      ))}
      <View
        style={{
          width: d * 0.78,
          height: d * 0.78,
          borderRadius: d,
          backgroundColor: "#ff60aa",
          borderWidth: 2,
          borderColor: ink,
        }}
      />
      <Animated.View
        style={{
          position: "absolute",
          alignItems: "center",
          width: d * 0.36,
          height: d * 0.84,
          transform: [
            {
              translateY: v.interpolate({
                inputRange: [0, 1],
                outputRange: [4, -5],
              }),
            },
            {
              rotate: v.interpolate({
                inputRange: [0, 1],
                outputRange: ["26deg", "38deg"],
              }),
            },
          ],
        }}
      >
        <View
          style={{
            position: "absolute",
            bottom: 0,
            width: d * 0.105,
            height: d * 0.59,
            borderRadius: 32,
            backgroundColor: gold,
            borderWidth: 3,
            borderColor: ink,
          }}
        />
        <View
          style={{
            width: d * 0.32,
            height: d * 0.4,
            borderRadius: d,
            backgroundColor: gold,
            borderWidth: 3,
            borderColor: ink,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <View
            style={{
              width: d * 0.215,
              height: d * 0.29,
              borderRadius: d,
              backgroundColor: "#ff921a",
              borderLeftWidth: 5,
              borderTopWidth: 5,
              borderColor: "#fff9b3",
            }}
          />
        </View>
      </Animated.View>
      {[-1, 1].map((n) => (
        <Text
          key={n}
          style={[
            letter(d * 0.17, "#fff8ae"),
            {
              position: "absolute",
              left: d * (0.42 + n * 0.33),
              top: d * (0.39 + n * 0.2),
            },
          ]}
        >
          ✦
        </Text>
      ))}
    </View>
  );
}

export default function StoryCard({
  id,
  portraits,
  go,
  back,
  previous,
}: {
  id: number;
  portraits: ImageSourcePropType[];
  go: (guess?: number) => void;
  back: () => void;
  previous: () => void;
}) {
  const { width, height } = useWindowDimensions();
  const u = Math.min(height, width / 1.95, 520);
  const e = episodes[id - 1];
  return (
    <ScrollView
      contentContainerStyle={{
        flexGrow: 1,
        alignItems: "center",
        justifyContent: "center",
        padding: 8,
      }}
    >
      <Pop
        style={{
          width: Math.min(width * 0.94, u * 2.05),
          borderRadius: 32,
          overflow: "hidden",
          borderWidth: 2,
          borderBottomWidth: 4,
          borderColor: ink,
          flexDirection: "row",
          backgroundColor: "#fffef1",
        }}
      >
        <View
          style={{
            width: "35%",
            backgroundColor: "#3155f5",
            justifyContent: "center",
            alignItems: "center",
            paddingVertical: 12,
            gap: 5,
          }}
        >
          <Text style={letter(u * 0.038, "#fff8ae")}>OWAMBE EXPRESS</Text>
          <Spoon size={u * 0.46} />
          <Text style={letter(u * 0.052, "white")}>
            The Missing{"\n"}Golden Spoon
          </Text>
        </View>
        <View
          style={{
            flex: 1,
            padding: u * 0.044,
            gap: u * 0.022,
            justifyContent: "center",
          }}
        >
          <View style={[s.row, { justifyContent: "space-between" }]}>
            <Text style={letter(u * 0.038, "#6541ca")}>
              STOP {String(id).padStart(2, "0")} / 10
            </Text>
            <Text style={letter(u * 0.037, "#06695c")}>
              {locations[id - 1]}
            </Text>
          </View>
          <Text style={[letter(u * 0.064), { textAlign: "left" }]}>
            {e.title}
          </Text>
          <View style={[s.row, { alignItems: "flex-start" }]}>
            <View style={{ alignItems: "center", gap: 3 }}>
              <Image
                source={portraits[e.speaker]}
                style={{
                  width: u * 0.166,
                  height: u * 0.166,
                  borderRadius: u * 0.083,
                  backgroundColor: [gold, pink, blue][e.speaker],
                  borderWidth: 2,
                  borderColor: ink,
                }}
              />
              <Text style={letter(u * 0.04)}>{crew[e.speaker].name}</Text>
            </View>
            <View
              style={{
                flex: 1,
                padding: u * 0.03,
                backgroundColor: "white",
                borderRadius: 18,
                borderTopLeftRadius: 2,
              }}
            >
              <Text
                style={[
                  letter(u * 0.044),
                  { textAlign: "left", lineHeight: u * 0.053 },
                ]}
              >
                {e.line}
              </Text>
            </View>
          </View>
          {id === 10 ? (
            <View style={s.row}>
              {guesses.map((choice, i) => (
                <View key={choice}>
                  {button(
                    choice,
                    () => go(i),
                    [pink, mint, blue][i],
                    Math.min(16, u * 0.039),
                  )}
                </View>
              ))}
            </View>
          ) : (
            <View style={{ alignItems: "center", gap: 5 }}>
              <Text style={letter(u * 0.038, "#753285")}>
                {id === 1
                  ? "Clear each stop to uncover a clue."
                  : "Last clue • " + episodes[id - 2].clue}
              </Text>
              {u > 335 && <Danfo count={id - 1} />}
            </View>
          )}
          <View style={[s.row, { justifyContent: "space-between" }]}>
            {button(
              id === 1 ? "Home" : "‹ Recap",
              id === 1 ? back : previous,
              blue,
              15,
            )}
            {button(
              id === 10 ? "Skip guess" : "Let’s go!   ▶",
              () => go(),
              gold,
              17,
            )}
          </View>
        </View>
      </Pop>
    </ScrollView>
  );
}
const s = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: 7,
    alignItems: "center",
    justifyContent: "center",
    flexWrap: "wrap",
  },
});
