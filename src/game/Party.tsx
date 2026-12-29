import React, { useEffect, useRef } from "react";
import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  View,
  ViewStyle,
  StyleProp,
} from "react-native";
import { ink, gold, mint, pink, blue, lilac, letter } from "../ui";

// Each stop brings one more part of the street party to the square.
export const stops = [
  [
    "Aunty Bisi’s danfo is stuck. Clear the road and pick up the band!",
    "The band is on board!",
    "Band",
  ],
  [
    "Rain don start! Open the drains so the canopy crew can get through.",
    "The canopies are up!",
    "Canopies",
  ],
  [
    "The school dancers need a rehearsal space. Clear their yard!",
    "The dancers are ready!",
    "Dancers",
  ],
  [
    "The clinic team needs supplies for the first-aid tent. Clear their route.",
    "First-aid tent ready!",
    "First aid",
  ],
  [
    "The sound crew just landed. Get their speakers out of the airport.",
    "Speakers connected!",
    "Speakers",
  ],
  [
    "No light, no party! Get the power back before the DJ arrives.",
    "Up NEPA! The lights are on!",
    "Lights",
  ],
  [
    "The market’s hot and prices are hotter. Help Mama T bring the jollof.",
    "Jollof for everyone!",
    "Jollof",
  ],
  [
    "The storm has stranded the masquerade troupe. Open the bridge!",
    "The troupe made it!",
    "Masquerade",
  ],
  [
    "One last permit. Break through corruption at Government House.",
    "Permit stamped!",
    "Permit",
  ],
  [
    "Everybody’s here. Clear Independence Square and let the owambe begin!",
    "Owambe time! Everybody dance!",
    "Stage",
  ],
];
export function Pop({
  children,
  style,
  delay = 0,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  delay?: number;
}) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const a = Animated.spring(v, {
      delay,
      toValue: 1,
      tension: 135,
      friction: 8,
      useNativeDriver: true,
    });
    a.start();
    return () => a.stop();
  }, []);
  return (
    <Animated.View
      style={[
        style,
        {
          opacity: v.interpolate({
            inputRange: [0, 0.5],
            outputRange: [0, 1],
            extrapolate: "clamp",
          }),
          transform: [
            {
              scale: v.interpolate({
                inputRange: [0, 1],
                outputRange: [0.73, 1],
              }),
            },
            {
              translateY: v.interpolate({
                inputRange: [0, 1],
                outputRange: [18, 0],
              }),
            },
          ],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}
export function Shower({ small = false }: { small?: boolean }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const a = Animated.timing(v, {
      toValue: 1,
      duration: small ? 920 : 1950,
      easing: Easing.linear,
      useNativeDriver: true,
    });
    a.start();
    return () => a.stop();
  }, []);
  return (
    <View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, { overflow: "hidden" }]}
    >
      {Array.from({ length: small ? 18 : 38 }, (_, i) => {
        const tween = (values: number[]) =>
          v.interpolate({ inputRange: [0, 0.32, 1], outputRange: values });
        return (
          <Animated.View
            key={i}
            style={{
              position: "absolute",
              left: small ? "50%" : ((((i * 37) % 100) + "%") as `${number}%`),
              top: small ? "36%" : -28,
              width: small ? 13 : 9,
              height: small ? 13 : 17,
              borderRadius: small ? 10 : 3,
              backgroundColor: [gold, mint, pink, blue, lilac][i % 5],
              opacity: tween([1, 1, 0]),
              transform: [
                {
                  translateX: tween([
                    0,
                    small ? 135 * Math.sin(i * 2.4) : 12,
                    small ? 190 * Math.sin(i * 2.4) : 42,
                  ]),
                },
                {
                  translateY: tween([
                    0,
                    small ? -75 + 59 * Math.cos(i * 2.4) : 60 + (i % 7) * 34,
                    small ? 210 : 440 + (i % 8) * 68,
                  ]),
                },
                {
                  rotate: v.interpolate({
                    inputRange: [0, 1],
                    outputRange: ["0deg", i % 2 ? "670deg" : "-480deg"],
                  }),
                },
              ],
            }}
          />
        );
      })}
    </View>
  );
}
export function Receipt({ title, cost }: { title: string; cost: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const a = Animated.timing(v, {
      toValue: 1,
      duration: 1500,
      useNativeDriver: true,
    });
    a.start();
    return () => a.stop();
  }, []);
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Shower small />
      <Animated.View
        style={{
          position: "absolute",
          alignSelf: "center",
          top: "28%",
          opacity: v.interpolate({
            inputRange: [0, 0.08, 0.75, 1],
            outputRange: [0, 1, 1, 0],
          }),
          transform: [
            {
              translateY: v.interpolate({
                inputRange: [0, 1],
                outputRange: [8, -42],
              }),
            },
          ],
        }}
      >
        <Pop
          style={{
            paddingHorizontal: 20,
            paddingVertical: 8,
            backgroundColor: gold,
            borderWidth: 3,
            borderRadius: 24,
            borderColor: ink,
          }}
        >
          <Text style={letter(19)}>
            {title} • −{cost} coins
          </Text>
        </Pop>
      </Animated.View>
    </View>
  );
}
export function Route({ cleared }: { cleared: number[] }) {
  return (
    <View style={{ alignItems: "center", gap: 4 }}>
      <Text style={letter(15)}>Owambe Express • {cleared.length}/10 stops</Text>
      <Danfo count={cleared.length} />
      <View
        style={{
          height: 14,
          flexDirection: "row",
          alignItems: "center",
          gap: 5,
        }}
      >
        {stops.map((stop, i) => (
          <View
            key={stop[2]}
            style={{
              width: 17,
              height: 11,
              borderWidth: 1.5,
              borderRadius: 7,
              borderColor: ink,
              backgroundColor: cleared.includes(i + 1)
                ? mint
                : i === cleared.length
                  ? gold
                  : "#ffffff90",
            }}
          />
        ))}
      </View>
    </View>
  );
}

export function Danfo({ count }: { count: number }) {
  const progress = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const trip = Animated.timing(progress, {
      toValue: 1,
      duration: 970,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    trip.start();
    return () => trip.stop();
  }, []);
  return (
    <View style={{ height: 33, width: 220 }}>
      <View
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 1,
          height: 5,
          backgroundColor: ink,
          borderRadius: 6,
        }}
      />
      <Animated.View
        style={{
          position: "absolute",
          bottom: 6,
          width: 47,
          height: 22,
          backgroundColor: gold,
          borderColor: ink,
          borderWidth: 2,
          borderRadius: 5,
          transform: [
            {
              translateX: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [0, 17 * count],
              }),
            },
            {
              translateY: progress.interpolate({
                inputRange: [0, 0.35, 0.6, 0.8, 1],
                outputRange: [0, -3, 0, -2, 0],
              }),
            },
          ],
        }}
      >
        <View style={{ flexDirection: "row", gap: 2, padding: 2 }}>
          {[1, 2, 3, 4].map((n) => (
            <View
              key={n}
              style={{
                backgroundColor: ink,
                width: 8,
                height: 8,
                borderRadius: 2,
              }}
            />
          ))}
        </View>
        <View style={{ height: 2, backgroundColor: ink }} />
        {[4, 29].map((left) => (
          <View
            key={left}
            style={{
              position: "absolute",
              left,
              bottom: -6,
              width: 10,
              height: 10,
              borderRadius: 7,
              borderWidth: 3,
              borderColor: ink,
              backgroundColor: "white",
            }}
          />
        ))}
      </Animated.View>
    </View>
  );
}
