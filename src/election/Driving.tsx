import React, { useEffect, useState } from "react";
import { View, Text } from "react-native";
import { native } from "../game/Record";
import { letter, button, blue, mint, gold, pink } from "../ui";
import { line } from "../game/Hub";
import { types } from "./mobility";
import { Round, clamp } from "./model";
import { useContact } from "./Touch";
const methods = [
  "Buttons",
  "Wheel",
  "Stick",
  ...(native?.hasSteering?.() ? ["Gyro"] : []),
];
function Pad({
  title,
  tint,
  active,
  change,
}: {
  title: string;
  tint: string;
  active: boolean;
  change: (down: boolean) => void;
}) {
  const input = useContact(
    () => change(true),
    () => change(false),
  );
  return (
    <View
      {...input}
      accessibilityLabel={title}
      style={
        {
          width: 71,
          height: 72,
          backgroundColor: tint,
          borderColor: active ? "white" : "#00213677",
          borderWidth: active ? 3 : 1,
          borderBottomWidth: active ? 3 : 6,
          borderRadius: 21,
          justifyContent: "center",
          transform: [{ scale: active ? 0.94 : 1 }],
          touchAction: "none",
        } as any
      }
    >
      <View pointerEvents="none">
        {title.length > 1 && (
          <View style={{ ...line, gap: 4, marginBottom: 4 }}>
            {[1, 2, 3, 4].map((n) => (
              <View
                key={n}
                style={{
                  width: 4,
                  height: 13,
                  borderRadius: 3,
                  backgroundColor: "#06304c70",
                }}
              />
            ))}
          </View>
        )}
        <Text style={letter(title.length > 1 ? 13 : 29)}>{title}</Text>
      </View>
    </View>
  );
}
export function Driving({ g }: { g: Round }) {
  const [mode, set] = useState(g.control);
  const [left, L] = useState(false),
    [right, R] = useState(false);
  useEffect(() => {
    if (mode === 0) g.turn = Number(right) - Number(left);
  }, [left, right, mode, g]);
  useEffect(() => {
    if (mode !== 3) return;
    const listener = native.addListener(
      "steer",
      ({ value }: { value: number }) => (g.turn = value),
    );
    native.startSteering();
    return () => {
      listener.remove();
      native.stopSteering();
    };
  }, [mode, g]);
  useEffect(() => () => g.resetPedals(), [g]);
  const wheel = useContact(
    (x) => (g.turn = clamp((x - 60) / 46, -1, 1)),
    () => (g.turn = 0),
  );
  return (
    <>
      <View style={{ position: "absolute", left: 10, bottom: 9, gap: 5 }}>
        {button(
          "Steering • " + methods[mode],
          () => {
            L(false);
            R(false);
            g.turn = 0;
            g.control = (mode + 1) % methods.length;
            set(g.control);
          },
          blue,
          13,
        )}
        {mode === 0 ? (
          <View style={line}>
            <Pad title="◀" tint={gold} active={g.turn < 0} change={L} />
            <Pad title="▶" tint={gold} active={g.turn > 0} change={R} />
          </View>
        ) : mode === 3 ? (
          <Text style={letter(14, "white")}>Tilt to steer</Text>
        ) : (
          <View
            {...wheel}
            style={
              {
                width: 120,
                height: 120,
                alignSelf: "center",
                justifyContent: "center",
                alignItems: "center",
                borderRadius: 62,
                backgroundColor: "#092941bd",
                touchAction: "none",
              } as any
            }
          >
            {mode === 2 ? (
              <View
                pointerEvents="none"
                style={{
                  width: 55,
                  height: 55,
                  borderRadius: 29,
                  backgroundColor: mint,
                  borderWidth: 3,
                  borderColor: "white",
                  transform: [{ translateX: g.turn * 32 }],
                }}
              />
            ) : (
              <View
                pointerEvents="none"
                style={{
                  width: 116,
                  height: 116,
                  borderRadius: 58,
                  borderWidth: 9,
                  borderColor: "#f5f5dc",
                  alignItems: "center",
                  justifyContent: "center",
                  transform: [{ rotate: g.turn * 121 + "deg" }],
                }}
              >
                <View
                  style={{ width: 99, height: 9, backgroundColor: "#f5f5dc" }}
                />
                <View
                  style={{
                    position: "absolute",
                    bottom: 0,
                    width: 9,
                    height: 51,
                    backgroundColor: "#f5f5dc",
                  }}
                />
                <View
                  style={{
                    position: "absolute",
                    width: 36,
                    height: 36,
                    borderRadius: 18,
                    backgroundColor: gold,
                  }}
                />
                <View
                  style={{
                    position: "absolute",
                    top: -9,
                    width: 14,
                    height: 9,
                    backgroundColor: pink,
                  }}
                />
              </View>
            )}
          </View>
        )}
      </View>
      <View
        style={{
          position: "absolute",
          right: 10,
          bottom: 9,
          alignItems: "flex-end",
          gap: 5,
        }}
      >
        <Text
          style={{
            ...letter(14, g.drifting ? gold : "white"),
            backgroundColor: "#092941",
            borderRadius: 14,
            padding: 7,
          }}
        >
          {g.drifting ? "DRIFT" : types[g.kind]} • {g.speed < 0 ? "R " : ""}
          {Math.round(Math.abs(g.speed) * 3.6)} km/h
        </Text>
        <View style={line}>
          <Pad
            title={"BRAKE\nREV"}
            active={g.brake}
            tint={pink}
            change={(v) => {
              g.brake = v;
              if (!v) g.reverseDelay = 0;
            }}
          />
          <Pad
            title="GAS"
            active={g.gas}
            tint={mint}
            change={(v) => (g.gas = v)}
          />
        </View>
      </View>
    </>
  );
}
