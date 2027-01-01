import { Wallet } from "./Wallet";
import { Purchase } from "./Purchase";
import { prize } from "./prize";
import { Palette, Store } from "./Studio";
import { Mark, Tap } from "../ui";
import React, { useLayoutEffect, useState, useRef } from "react";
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
export function Avatar({
  look,
  size,
  rank,
}: {
  look: Look;
  size: number;
  rank?: number;
}) {
  const ref = useRef(look),
    dispose = useRef(() => {});
  ref.current = look;
  const mounted = useRef(true);
  const renderOnce = useRef(() => {});
  useLayoutEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      dispose.current();
    };
  }, []);
  useLayoutEffect(() => {
    renderOnce.current();
  }, [look]);

  function render(gl: ExpoWebGLRenderingContext) {
    if (!mounted.current) return;
    dispose.current();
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
    const trophy = rank === undefined ? undefined : prize(scene, rank),
      hand = new T.Vector3(),
      born = Date.now();
    if (trophy) {
      cam.position.x = 0.26;
      cam.zoom = 0.84;
      cam.updateProjectionMatrix();
    }
    let frame = 0,
      last: Look | undefined;
    function paint() {
      if (!mounted.current) return;
      if (trophy || ref.current !== last) {
        last = ref.current;
        b.reset();
        const t = (Date.now() - born) / 1000;
        const enter = trophy ? Math.min(1, Math.max(0, (t - 1.22) / 1.42)) : 1;
        const blend = enter * enter * (3 - 2 * enter);
        if (trophy) {
          const angle = (1 - blend) * (0.88 * Math.cos(t * 1.35));
          cam.position.set(
            0.26 * blend + 5 * Math.sin(angle),
            1.31 + 0.56 * (1 - blend),
            5 * Math.cos(angle),
          );
          cam.lookAt(0.26 * blend, 1.25 + 0.16 * (1 - blend), 0);
          cam.zoom = 1.78 - 0.96 * blend;
          cam.updateProjectionMatrix();
        }
        person(
          b.draw,
          3,
          -3.3 * (1 - blend),
          t,
          0,
          true,
          last,
          undefined,
          "ready",
          trophy ? hand : undefined,
        );
        trophy?.move(t, hand);
        b.flush();
        engine.render(scene, cam);
        gl.endFrameEXP();
      }
      if (trophy) frame = requestAnimationFrame(paint);
    }
    if (!trophy) renderOnce.current = paint;
    paint();
    dispose.current = () => {
      renderOnce.current = () => {};
      cancelAnimationFrame(frame);
      trophy?.dispose();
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
  store,
}: {
  value: Custom;
  save: (c: Custom) => void;
  cancel: () => void;
  store: Store;
}) {
  const [order, ask] = useState<{
    name: string;
    cost: number;
    buy: () => void;
  }>();
  const [look, set] = useState(value.look),
    [name, rename] = useState(value.name);
  const { width, height } = useWindowDimensions();
  const [tab, change] = useState("Build");
  const options = {
    Build: ["Strong", "Lean", "Tall", "Compact", "Heavy", "Runner"],
    Style: ["Fade", "Buns", "Cap", "Afro", "Twists", "Headband"],
    Face: ["Classic", "Round", "Long", "Shades", "Moustache"],
    Accessory: ["None", "Dark lenses", "Chain", "Studs", "Full set"],
  };
  const key = tab.toLowerCase() as keyof Look;
  const choices = options[tab as keyof typeof options];
  return (
    <View
      style={{
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        padding: 12,
        gap: 16,
      }}
    >
      <View style={{ alignItems: "center", gap: 6 }}>
        <Avatar look={look} size={Math.min(width * 0.31, height * 0.55)} />
        <TextInput
          style={[
            letter(17),
            {
              borderRadius: 30,
              padding: 10,
              width: 165,
              backgroundColor: "white",
            },
          ]}
          value={name}
          maxLength={12}
          onChangeText={rename}
        />
      </View>
      <View style={{ flex: 1, gap: 7, maxHeight: "100%" }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <Text style={letter(20, "white")}>Shooter studio</Text>
          <Wallet small />
        </View>
        <ScrollView
          horizontal
          style={{ flexGrow: 0, minHeight: 50 }}
          contentContainerStyle={{ gap: 4 }}
        >
          {[
            ...Object.keys(options),
            "Skin",
            "Shirt",
            "Hair",
            "Shorts",
            "Shoes",
            "Trim",
          ].map((x) => (
            <View key={x}>
              {button(x, () => change(x), x === tab ? gold : "white", 14)}
            </View>
          ))}
        </ScrollView>
        <ScrollView
          contentContainerStyle={{
            padding: 8,
            backgroundColor: "#fff9ea",
            borderRadius: 20,
          }}
        >
          {choices ? (
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
              {choices.map((x, i) => {
                const cost =
                    tab === "Accessory"
                      ? i * 15
                      : tab === "Style" && i === 4
                        ? 40
                        : 0,
                  locked = cost && !store.owned.includes(x);
                return (
                  <View key={x}>
                    {button(
                      locked ? x + " • " + cost : x,
                      () => {
                        if (locked)
                          ask({
                            name: x,
                            cost,
                            buy: () => {
                              if (store.buy(x, cost))
                                set({ ...look, [key]: i });
                            },
                          });
                        else set({ ...look, [key]: i });
                      },
                      (look[key] ?? 0) === i ? mint : lilac,
                      15,
                    )}
                  </View>
                );
              })}
            </View>
          ) : (
            <Palette
              skin={key === "skin"}
              value={String(look[key] ?? "#211947")}
              change={(c) => set({ ...look, [key]: c })}
            />
          )}
        </ScrollView>
        <View style={{ flexDirection: "row", gap: 6 }}>
          {button("Back", cancel, lilac)}
          {button(
            "Save shooter",
            () => save({ look, name: name.trim() || "Player" }),
            gold,
          )}
        </View>
      </View>
      {order && (
        <Purchase {...order} coins={store.coins} close={() => ask(undefined)} />
      )}
    </View>
  );
}
