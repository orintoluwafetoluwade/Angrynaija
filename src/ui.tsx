import React from "react";
import { Pressable, Text, TextStyle } from "react-native";
export const ink = "#28194f",
  pink = "#ff668b",
  gold = "#ffcd3d",
  mint = "#45edbb",
  lilac = "#c4a4ff",
  blue = "#62ddff";
export function letter(fontSize: number, color = ink): TextStyle {
  return { fontFamily: "Lilita", fontSize, color, textAlign: "center" };
}
export function button(
  title: string,
  press: () => void,
  color = mint,
  size = 17,
  disabled = false,
) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={press}
      style={({ pressed }) => ({
        backgroundColor: color,
        borderColor: ink,
        borderWidth: 2.5,
        borderBottomWidth: pressed ? 2 : 5,
        opacity: disabled ? 0.58 : 1,
        borderRadius: 50,
        minWidth: 42,
        height: Math.max(42, size * 2 + 12),
        paddingHorizontal: size > 20 ? 32 : 13,
        justifyContent: "center",
        alignItems: "center",
        transform: [{ scale: pressed ? 0.94 : 1 }],
      })}
    >
      <Text style={letter(size)}>{title}</Text>
    </Pressable>
  );
}
