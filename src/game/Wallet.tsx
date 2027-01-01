import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  Animated,
  Easing,
  Image,
  Platform,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { letter, gold } from "../ui";
const coin = require("../../assets/ui/hn-coin.png");
const Balance = createContext<{
  value: number;
  anchor: React.RefObject<View | null>;
} | null>(null);

export function Wallet({ small = false }: { small?: boolean }) {
  const state = useContext(Balance)!;
  const d = small ? 23 : 32;
  return (
    <View
      accessible
      accessibilityLabel={state.value + " coins"}
      pointerEvents="none"
      style={{
        flexDirection: "row",
        gap: 4,
        alignItems: "center",
        paddingRight: small ? 6 : 11,
        paddingLeft: 2,
        paddingVertical: 2,
        borderRadius: 24,
        backgroundColor: "#092638",
        borderColor: "#ffca46",
        borderWidth: 1,
      }}
    >
      <View collapsable={false} ref={state.anchor}>
        <Image style={{ width: d, height: d }} source={coin} />
      </View>
      <Text numberOfLines={1} style={letter(small ? 12 : 16, "#fffbea")}>
        {state.value.toLocaleString("en-US")}
      </Text>
    </View>
  );
}
type Reward = { id: number; x: number; y: number; gain: number };
function Flight({ reward, done }: { reward: Reward; done: () => void }) {
  const progress = useRef(new Animated.Value(0)).current;
  const { width: w, height: h } = useWindowDimensions();
  const { x, y, gain } = reward;
  const count = Math.min(14, 4 + Math.ceil(Math.sqrt(gain)));
  useEffect(() => {
    const anim = Animated.timing(progress, {
      toValue: 1,
      easing: Easing.linear,
      duration: 1130,
      isInteraction: false,
      useNativeDriver: Platform.OS !== "web",
    });
    anim.start(({ finished }) => {
      if (finished) done();
    });
    return () => anim.stop();
  }, [progress]);
  const dx = w * 0.47 - x,
    dy = h * 0.56 - y;
  return (
    <View
      pointerEvents="none"
      style={{ position: "absolute", left: x, top: y }}
    >
      {Array.from({ length: count }, (_, i) => {
        const start = (0.31 * i) / count;
        const at = (values: number[]) =>
          progress.interpolate({
            inputRange: [
              start,
              start + 0.115,
              start + 0.24,
              start + 0.445,
              start + 0.575,
              start + 0.62,
            ],
            outputRange: values,
            extrapolate: "clamp",
          });
        const side = Math.sin(i * 2.4) * Math.min(w * 0.18, 132),
          lift = Math.cos(i * 2.4) * 53;
        return (
          <Animated.Image
            key={i}
            source={coin}
            style={{
              position: "absolute",
              width: 31,
              height: 31,
              left: -15,
              top: -15,
              opacity: at([0, 1, 1, 1, 1, 0]),
              transform: [
                {
                  translateX: at([
                    dx,
                    dx + side * 0.7,
                    dx + side,
                    dx * 0.58 + side * 0.39,
                    0,
                    0,
                  ]),
                },
                {
                  translateY: at([
                    dy,
                    dy + lift,
                    dy * 0.75 + lift,
                    dy * 0.26 + lift * 0.37,
                    0,
                    0,
                  ]),
                },
                { scale: at([0.2, 1.19, 1.04, 0.86, 0.72, 1.15]) },
                { scaleX: at([1, 0.32, 1, 0.4, 1, 1]) },
                {
                  rotate: progress.interpolate({
                    inputRange: [0, 1],
                    outputRange: [i * 41 + "deg", "0deg"],
                  }),
                },
              ],
            }}
          />
        );
      })}
      <Animated.View
        style={{
          position: "absolute",
          left: -6,
          top: 19,
          borderRadius: 19,
          paddingHorizontal: 10,
          paddingVertical: 3,
          backgroundColor: "#113a30",
          opacity: progress.interpolate({
            inputRange: [0, 0.4, 0.53, 0.9, 1],
            outputRange: [0, 0, 1, 1, 0],
          }),
          transform: [
            {
              scale: progress.interpolate({
                inputRange: [0, 0.47, 0.61, 0.75, 1],
                outputRange: [0.4, 0.6, 1.24, 1, 0.93],
              }),
            },
          ],
        }}
      >
        <Text style={letter(17, gold)}>+{gain}</Text>
      </Animated.View>
    </View>
  );
}

// Observe committed balances, so purchases never produce an award and
// restoring a save doesn't replay yesterday's winnings. Keep a bounded
// number of simultaneous streams during the closely spaced race pickups.
export function CoinLayer({
  style,
  value,
  children,
}: {
  style: React.ComponentProps<typeof View>["style"];
  value: number;
  children: React.ReactNode;
}) {
  const anchor = useRef<View>(null),
    last = useRef(value),
    serial = useRef(0);
  const [bursts, show] = useState<Reward[]>([]);
  const insets = useSafeAreaInsets();
  useEffect(() => {
    const gain = value - last.current;
    last.current = value;
    if (gain <= 0) return;
    const id = ++serial.current;
    requestAnimationFrame(() =>
      anchor.current?.measureInWindow((x, y, w, h) => {
        if (!w) return;
        const award = {
          x: x + w * 0.5 - insets.left,
          y: y + h * 0.5 - insets.top,
          id,
          gain,
        };
        show((old) => [...old.slice(-2), award]);
      }),
    );
  }, [value, insets.left, insets.top]);
  return (
    <Balance.Provider value={{ value, anchor }}>
      <View style={style}>
        {children}
        {!!bursts.length && (
          <View style={StyleSheet.absoluteFill} pointerEvents="none">
            {bursts.map((b) => (
              <Flight
                key={b.id}
                reward={b}
                done={() => show((old) => old.filter((t) => t.id !== b.id))}
              />
            ))}
          </View>
        )}
      </View>
    </Balance.Provider>
  );
}
