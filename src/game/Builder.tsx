import { Mark, Tap } from "../ui";
import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  useWindowDimensions,
  ScrollView,
} from "react-native";
import { GLView, ExpoWebGLRenderingContext } from "expo-gl";
import * as T from "three";
import { Look } from "./crew";
import { batch } from "./art";
import { person } from "./people";
import { ink, letter, button, mint, gold, lilac } from "../ui";
export type Custom = { look: Look; name: string };
export function Avatar({ look, size }: { look: Look; size: number }) {
  const ref = useRef(look),
    dispose = useRef(() => {});
  ref.current = look;
  useEffect(() => () => dispose.current(), []);
  function render(gl: ExpoWebGLRenderingContext) {
    const canvas = gl.canvas || {
      width: gl.drawingBufferWidth,
      height: gl.drawingBufferHeight,
      style: {},
      addEventListener() {},
      removeEventListener() {},
    };
    const engine = new T.WebGLRenderer({
      context: gl,
      canvas: canvas as HTMLCanvasElement,
    });
    const scene = new T.Scene(),
      b = batch(scene, 160),
      cam = new T.OrthographicCamera(-1.36, 1.36, 1.36, -1.36, 0.1, 20);
    scene.background = new T.Color(0xc6f9ff);
    cam.position.set(0, 1.25, 5);
    scene.add(new T.HemisphereLight(0xfffaff, 0xffe0cf, 2.1));
    const sun = new T.DirectionalLight(0xffefd8, 2.3);
    sun.position.set(-3, 4, 5);
    scene.add(sun);
    let frame = 0,
      last: Look | undefined;
    function paint() {
      if (ref.current !== last) {
        last = ref.current;
        b.reset();
        person(b.draw, 3, 0, 0, 0, true, last);
        b.flush();
        engine.render(scene, cam);
        gl.endFrameEXP();
      }
      frame = requestAnimationFrame(paint);
    }
    paint();
    dispose.current = () => {
      cancelAnimationFrame(frame);
      b.dispose();
      engine.dispose();
    };
  }
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: 28,
        overflow: "hidden",
      }}
    >
      <GLView
        style={StyleSheet.absoluteFill}
        msaaSamples={4}
        onContextCreate={render}
      />
    </View>
  );
}
export default function Builder({
  value,
  save,
  cancel,
}: {
  value: Custom;
  save: (c: Custom) => void;
  cancel: () => void;
}) {
  const [look, set] = useState(value.look),
    [name, rename] = useState(value.name);
  const { width, height } = useWindowDimensions();
  function field(key: "style" | "build", title: string, values: string[]) {
    return (
      <View style={s.row}>
        <Text style={[letter(16), { width: 48 }]}>{title}</Text>
        {values.map((v, i) => (
          <Tap
            key={v}
            onPress={() => set({ ...look, [key]: i })}
            style={[
              s.choice,
              { backgroundColor: look[key] === i ? gold : "white" },
            ]}
          >
            <Text style={letter(15)}>{v}</Text>
          </Tap>
        ))}
      </View>
    );
  }
  function colors(key: "skin" | "shirt", title: string, options: string[]) {
    return (
      <View style={s.row}>
        <Text style={[letter(16), { width: 48 }]}>{title}</Text>
        {options.map((v) => (
          <Tap
            accessibilityLabel={title + " " + v}
            key={v}
            onPress={() => set({ ...look, [key]: v })}
            style={{
              backgroundColor: v,
              borderRadius: 30,
              width: 48,
              height: 48,
              borderWidth: look[key] === v ? 4 : 1,
              borderColor: ink,
            }}
          >
            {look[key] === v && <Mark name="check" color="white" />}
          </Tap>
        ))}
      </View>
    );
  }
  return (
    <ScrollView
      contentContainerStyle={{
        flexGrow: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 10,
      }}
    >
      <View style={[s.row, { gap: 12, flexWrap: "wrap" }]}>
        <View style={{ alignItems: "center", gap: 5 }}>
          <Text style={letter(22, "white")}>My shooter</Text>
          <Avatar look={look} size={Math.min(width * 0.34, height * 0.57)} />
          <TextInput
            value={name}
            maxLength={12}
            placeholder="Name"
            selectTextOnFocus
            onChangeText={rename}
            style={[
              letter(20),
              s.choice,
              { width: 160, backgroundColor: "white" },
            ]}
          />
        </View>
        <View
          style={{
            padding: 13,
            borderWidth: 3,
            borderRadius: 28,
            borderColor: ink,
            backgroundColor: "#fff5df",
            gap: 10,
          }}
        >
          {field("build", "Build", ["Strong", "Lean", "Tall"])}
          {field("style", "Style", ["Fade", "Buns", "Cap"])}
          {colors("skin", "Skin", [
            "#522919",
            "#71391f",
            "#9b4f29",
            "#b96136",
            "#dd9060",
            "#efb38a",
          ])}
          {colors("shirt", "Kit", [
            "#fa5149",
            "#ed4386",
            "#7847da",
            "#008daa",
            "#029650",
            "#f79b07",
          ])}
          <View style={s.row}>
            {button("Back", cancel, lilac)}
            {button(
              "Save shooter",
              () => save({ look, name: name.trim() || "Player" }),
              mint,
            )}
          </View>
        </View>
      </View>
    </ScrollView>
  );
}
const s = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  choice: {
    minHeight: 48,
    minWidth: 48,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderRadius: 25,
    borderColor: ink,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
});
