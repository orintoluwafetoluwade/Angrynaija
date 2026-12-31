import React, { useEffect, useState } from "react";
import { Text, View, Platform } from "react-native";
import { native } from "../game/Record";
import { letter, gold, blue, mint, pink, button } from "../ui";
import { line } from "../game/Hub";
import { types } from "./mobility";
import type { Round } from "./model";
const methods = native?.hasSteering?.()
  ? ["Buttons", "Wheel", "Gyro"]
  : ["Buttons", "Wheel"];
function hold(
  start: (e: any) => void,
  end: () => void,
  move?: (e: any) => void,
) {
  return Platform.OS === "web"
    ? {
        onPointerDown: (e: any) => {
          e.currentTarget.setPointerCapture?.(e.pointerId);
          start(e);
        },
        onPointerMove: (e: any) => {
          if (e.buttons) move?.(e);
        },
        onPointerUp: end,
        onPointerCancel: end,
      }
    : {
        onTouchStart: start,
        onTouchMove: move,
        onTouchEnd: end,
        onTouchCancel: end,
      };
}
export function Driving({ g }: { g: Round }) {
  const [mode, set] = useState(g.control);
  useEffect(() => {
    if (mode === 2) native.startSteering();
    const l =
      mode === 2
        ? native.addListener(
            "steer",
            ({ value }: { value: number }) => (g.turn = value),
          )
        : null;
    return () => {
      l?.remove();
      if (mode === 2) native.stopSteering();
      g.resetPedals();
    };
  }, [g, mode]);
  const pad = (label: string, c: string, toggle: (v: boolean) => void) => (
    <View
      accessibilityLabel={label}
      {...hold(
        () => toggle(true),
        () => toggle(false),
      )}
      style={{
        width: 66,
        height: 68,
        borderRadius: 21,
        borderBottomWidth: 5,
        borderColor: "#0005",
        backgroundColor: c,
        justifyContent: "center",
      }}
    >
      <Text pointerEvents="none" style={letter(label.length === 1 ? 29 : 13)}>
        {label}
      </Text>
    </View>
  );
  const wheel = (e: any) => {
    const p = e.nativeEvent,
      rect = e.currentTarget.getBoundingClientRect?.();
    const x = rect ? p.clientX - rect.left : p.locationX;
    g.turn = Math.max(-1, Math.min(1, (x - 59) / 47));
  };
  return (
    <>
      <View style={{ position: "absolute", left: 10, bottom: 10, gap: 5 }}>
        {button(
          "Steering • " + methods[mode],
          () => {
            g.control = (mode + 1) % methods.length;
            set(g.control);
          },
          blue,
          13,
        )}
        {mode === 0 ? (
          <View style={line}>
            {pad("◀", gold, (v) => (g.turn = v ? -1 : 0))}
            {pad("▶", gold, (v) => (g.turn = v ? 1 : 0))}
          </View>
        ) : mode === 1 ? (
          <View
            {...hold(wheel, () => (g.turn = 0), wheel)}
            style={{
              width: 118,
              height: 118,
              alignSelf: "center",
              borderRadius: 60,
              backgroundColor: "#092941c9",
              borderWidth: 9,
              borderColor: "#ece8c9",
              justifyContent: "center",
            }}
          >
            <Text
              pointerEvents="none"
              style={{
                ...letter(40, gold),
                transform: [{ rotate: g.turn * 115 + "deg" }],
              }}
            >
              ⊥
            </Text>
          </View>
        ) : (
          <Text style={letter(14, "white")}>Tilt to steer</Text>
        )}
      </View>
      <View
        style={{
          position: "absolute",
          right: 10,
          bottom: 10,
          alignItems: "flex-end",
          gap: 6,
        }}
      >
        <Text
          style={{
            ...letter(14, "white"),
            backgroundColor: "#092941",
            borderRadius: 14,
            padding: 7,
          }}
        >
          {types[g.kind]} • {g.speed < 0 ? "R " : ""}
          {Math.round(Math.abs(g.speed) * 3.6)} km/h
        </Text>
        <View style={line}>
          {pad("BRAKE\nREV", pink, (v) => (g.brake = v))}
          {pad("GAS", mint, (v) => (g.gas = v))}
        </View>
      </View>
    </>
  );
}
