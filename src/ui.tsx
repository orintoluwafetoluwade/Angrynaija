import React from "react";
import {
  Animated,
  View,
  Platform,
  PressableProps,
  Pressable,
  Text,
  TextStyle,
} from "react-native";
export const ink = "#181715",
  pink = "#ff60aa",
  gold = "#ffdb40",
  mint = "#50f0b1",
  field = "#008751",
  lilac = "#cbb3ff",
  blue = "#79deff";
export function letter(fontSize: number, color = ink): TextStyle {
  return {
    fontFamily: fontSize >= 22 ? "Fredoka" : "Lexend",
    includeFontPadding: false,
    fontSize,
    color,
    textAlign: "center",
  };
}
export function button(
  title: string,
  press: () => void,
  color = mint,
  size = 17,
  disabled = false,
  foreground = color === ink ? "white" : ink,
) {
  const mark =
    title === "↻"
      ? "retry"
      : title.endsWith("▶")
        ? "play"
        : title.startsWith("♫")
          ? "music"
          : title === "Pause"
            ? "pause"
            : null;
  const text = title.replace(/[↻▶♫]/g, "").trim();
  return (
    <Tap
      accessibilityLabel={text || "Restart level"}
      accessibilityRole="button"
      disabled={disabled}
      onPress={press}
      style={({ pressed }) => ({
        backgroundColor: color,
        borderBottomWidth: pressed ? 0 : 3,
        borderColor: color === ink ? "#080808" : "#15110024",
        opacity: disabled ? 0.58 : 1,
        borderRadius: 99,
        minWidth: 48,
        height: Math.max(48, size * 2 + 14),
        paddingHorizontal: size > 20 ? 48 : 14,
        justifyContent: "center",
        alignItems: "center",
        transform: [{ scale: pressed ? 0.94 : 1 }],
      })}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
        {mark && <Mark name={mark} color={foreground} />}
        {!!text && <Text style={letter(size, foreground)}>{text}</Text>}
      </View>
    </Tap>
  );
}

// Shape icons keep controls independent of emoji fallback and font coverage.
export function Mark({
  name,
  color = ink,
}: {
  name: "minus" | "plus" | "play" | "check" | "pause" | "retry" | "music";
  color?: string;
}) {
  const bar = {
    backgroundColor: color,
    borderRadius: 3,
    width: 18,
    height: 4,
    position: "absolute" as const,
  };
  return (
    <View
      pointerEvents="none"
      style={{
        width: 20,
        height: 20,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {name === "minus" || name === "plus" ? (
        <>
          <View style={bar} />
          {name === "plus" && (
            <View style={[bar, { transform: [{ rotate: "90deg" }] }]} />
          )}
        </>
      ) : name === "play" ? (
        <View
          style={{
            borderLeftWidth: 14,
            borderTopWidth: 9,
            borderBottomWidth: 9,
            borderLeftColor: color,
            borderTopColor: "transparent",
            borderBottomColor: "transparent",
            marginLeft: 3,
          }}
        />
      ) : name === "check" ? (
        <View
          style={{
            width: 10,
            height: 17,
            borderRightWidth: 4,
            borderBottomWidth: 4,
            borderColor: color,
            transform: [{ rotate: "43deg" }],
          }}
        />
      ) : name === "retry" ? (
        <>
          <View
            style={{
              width: 18,
              height: 18,
              borderWidth: 3,
              borderLeftColor: "transparent",
              borderColor: color,
              borderRadius: 10,
              transform: [{ rotate: "-25deg" }],
            }}
          />
          <View
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              borderBottomColor: color,
              borderBottomWidth: 8,
              borderRightWidth: 8,
              borderRightColor: "transparent",
            }}
          />
        </>
      ) : (
        <>
          {[-1, 1].map((a) => (
            <View
              key={a}
              style={[bar, { width: 4, height: 15, left: 8 + a * 5 }]}
            />
          ))}
          {name === "music" && (
            <>
              <View style={[bar, { top: 2, width: 14 }]} />
              {[0, 10].map((x) => (
                <View
                  key={x}
                  style={[bar, { width: 8, height: 7, left: x, top: 12 }]}
                />
              ))}
            </>
          )}
        </>
      )}
    </View>
  );
}
export function Tap({
  children,
  ...props
}: Omit<PressableProps, "children"> & { children: React.ReactNode }) {
  const value = React.useRef(new Animated.Value(1)).current;
  const animate = (toValue: number) =>
    Animated.spring(value, {
      toValue,
      speed: 34,
      bounciness: 8,
      useNativeDriver: Platform.OS !== "web",
    }).start();
  return (
    <Pressable
      accessibilityRole="button"
      {...props}
      onPressIn={() => animate(0.92)}
      onPressOut={() => animate(1)}
    >
      <Animated.View
        pointerEvents="none"
        style={{
          alignItems: "center",
          justifyContent: "center",
          transform: [{ scale: value }],
        }}
      >
        {children}
      </Animated.View>
    </Pressable>
  );
}
