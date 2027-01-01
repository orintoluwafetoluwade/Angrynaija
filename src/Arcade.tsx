import React, { useEffect, useRef } from "react";
import {
  Animated,
  Easing,
  Image,
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { field, letter } from "./ui";
const native = Platform.OS !== "web";
export function Skyline({ home }: { home: boolean }) {
  return (
    <View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, { backgroundColor: field }]}
    >
      <Image
        accessible={false}
        source={require("../assets/ui/green-rush.png")}
        resizeMode="stretch"
        style={{ width: "100%", height: "100%", opacity: home ? 1 : 0.38 }}
      />
    </View>
  );
}
export function Entrance({ children }: { children: React.ReactNode }) {
  const entry = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const a = Animated.timing(entry, {
      toValue: 1,
      duration: 300,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: native,
    });
    a.start();
    return () => a.stop();
  }, [entry]);
  return (
    <Animated.View
      style={{
        flex: 1,
        opacity: entry,
        transform: [
          {
            translateY: entry.interpolate({
              inputRange: [0, 1],
              outputRange: [16, 0],
            }),
          },
        ],
      }}
    >
      {children}
    </Animated.View>
  );
}
export function Express({ width }: { width: number }) {
  const bounce = useRef(new Animated.Value(0)).current,
    entry = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const drive = Animated.spring(entry, {
      toValue: 1,
      friction: 9,
      tension: 74,
      useNativeDriver: native,
    });
    const drift = Animated.loop(
      Animated.sequence(
        [1, 0].map((toValue) =>
          Animated.timing(bounce, {
            toValue,
            duration: 1240,
            easing: Easing.inOut(Easing.sin),
            isInteraction: false,
            useNativeDriver: native,
          }),
        ),
      ),
    );
    drive.start();
    drift.start();
    return () => {
      drive.stop();
      drift.stop();
    };
  }, [entry, bounce]);
  return (
    <View
      style={{
        width,
        height: width * 0.78,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Image
        source={require("../assets/ui/stickers.png")}
        style={{ width, height: width * 0.78, position: "absolute" }}
      />
      <Animated.Image
        resizeMode="contain"
        source={require("../assets/ui/express.png")}
        style={{
          width: width * 0.81,
          marginTop: width * 0.046,
          height: width * 0.51,
          transform: [
            {
              translateX: entry.interpolate({
                inputRange: [0, 1],
                outputRange: [width, 0],
              }),
            },
            {
              translateY: bounce.interpolate({
                inputRange: [0, 1],
                outputRange: [0, -5],
              }),
            },
            {
              rotate: bounce.interpolate({
                inputRange: [0, 1],
                outputRange: ["-1deg", "1deg"],
              }),
            },
          ],
        }}
      />
      <Animated.Image
        accessible={false}
        source={require("../assets/ui/sling.png")}
        style={{
          position: "absolute",
          width: width * 0.32,
          height: width * 0.32,
          left: -width * 0.035,
          bottom: -width * 0.012,
          transform: [
            {
              rotate: bounce.interpolate({
                inputRange: [0, 1],
                outputRange: ["-17deg", "-9deg"],
              }),
            },
            {
              translateY: bounce.interpolate({
                inputRange: [0, 1],
                outputRange: [0, -6],
              }),
            },
          ],
        }}
      />
      <Image
        source={require("../assets/ui/dust.png")}
        style={{
          position: "absolute",
          width: width * 0.27,
          height: width * 0.27,
          right: 0,
          bottom: 0,
        }}
      />{" "}
    </View>
  );
}
export function Wordmark({ size }: { size: number }) {
  return (
    <View style={{ alignItems: "center", marginBottom: size * 0.055 }}>
      {["Happy", "Naija"].map((word, i) => (
        <View
          key={word}
          style={{
            height: size * 0.99,
            justifyContent: "center",
            transform: [{ rotate: i ? "2deg" : "-4deg" }],
          }}
        >
          <Text
            style={[
              letter(size, "white"),
              {
                fontFamily: "Fredoka",
                textShadowColor: "#00482c",
                textShadowOffset: { width: 0, height: 4 },
                textShadowRadius: 1,
                letterSpacing: -size * 0.019,
                lineHeight: size * 1.3,
              },
            ]}
          >
            {word}
          </Text>
          <Image
            accessible={false}
            source={
              i
                ? require("../assets/ui/bolt.png")
                : require("../assets/ui/hn-coin.png")
            }
            style={{
              position: "absolute",
              ...(i
                ? { left: -size * 0.52, top: size * 0.26 }
                : { right: -size * 0.48, top: -size * 0.04 }),
              width: size * (i ? 0.39 : 0.51),
              height: size * (i ? 0.47 : 0.51),
              transform: [{ rotate: i ? "-14deg" : "16deg" }],
            }}
          />
        </View>
      ))}
    </View>
  );
}
