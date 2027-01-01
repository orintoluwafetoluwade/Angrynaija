import { Wallet } from "./Wallet";
import React, { useState } from "react";
import { Text, View, ScrollView, TextInput } from "react-native";
import { button, letter, ink, gold, mint, lilac, Tap } from "../ui";
import { BallDesign } from "./festival";
export type Store = {
  coins: number;
  owned: string[];
  buy: (name: string, price: number) => boolean;
};
const row = {
  flexDirection: "row" as const,
  gap: 6,
  alignItems: "center" as const,
  justifyContent: "center" as const,
  flexWrap: "wrap" as const,
};
function hex(n: number) {
  return n.toString(16).padStart(2, "0");
}
const hues = [
  "#171626",
  "#ffffff",
  "#ff4343",
  "#ff871f",
  "#ffd930",
  "#11ad5b",
  "#23dee0",
  "#1752ed",
  "#9035fc",
  "#ff2d90",
  "#52212c",
  "#006848",
  "#a7fcba",
  "#fbabae",
  "#46418f",
  "#00c5ad",
  "#ffde95",
  "#a87c41",
  "#9eabe9",
  "#32465d",
];
const tones = [
  "#34190e",
  "#592e1d",
  "#71391f",
  "#874124",
  "#9b4f29",
  "#b96136",
  "#dd9060",
  "#efb38a",
  "#f5cd97",
  "#ffdec2",
  "#422219",
  "#834728",
  "#b87652",
  "#692b12",
  "#935a3c",
  "#cd967c",
  "#f5bfa9",
  "#ef9871",
  "#a06349",
  "#713f33",
];
export function Palette({
  value,
  change,
  skin = false,
}: {
  value: string;
  change: (c: string) => void;
  skin?: boolean;
}) {
  const [draft, type] = useState("");
  return (
    <View style={{ gap: 6 }}>
      <View style={row}>
        {(skin ? tones : hues).map((c) => (
          <Tap
            children={null}
            key={c}
            accessibilityLabel={c}
            style={{
              backgroundColor: c,
              width: 32,
              height: 32,
              borderRadius: 22,
              borderWidth: value === c ? 4 : 1,
              borderColor: ink,
            }}
            onPress={() => {
              type("");
              change(c);
            }}
          />
        ))}
      </View>
      {["R", "G", "B"].map((label, i) => (
        <View key={label} style={row}>
          <Text style={letter(14)}>{label}</Text>
          {Array.from({ length: 16 }, (_, k) => {
            const c =
              value.slice(0, 1 + i * 2) + hex(k * 17) + value.slice(3 + i * 2);
            return (
              <Tap
                children={null}
                key={k}
                accessibilityLabel={label + " " + k * 17}
                style={{
                  width: 16,
                  height: 28,
                  borderRadius: 5,
                  backgroundColor: c,
                  borderColor: ink,
                  borderWidth: c === value ? 2 : 0,
                }}
                onPress={() => {
                  type("");
                  change(c);
                }}
              />
            );
          })}
        </View>
      ))}
      <View style={row}>
        <Text style={letter(14)}>Custom hex</Text>
        <TextInput
          key={value}
          placeholder={value}
          maxLength={7}
          style={[
            letter(16),
            {
              padding: 8,
              backgroundColor: "white",
              width: 115,
              borderRadius: 18,
            },
          ]}
          onChangeText={(t) => {
            type(t);
            if (/^#?[a-f0-9]{6}$/i.test(t)) change("#" + t.replace("#", ""));
          }}
          value={draft}
        />
        <View
          style={{
            width: 32,
            height: 32,
            borderRadius: 16,
            backgroundColor: value,
          }}
        />
      </View>
    </View>
  );
}
import { Purchase } from "./Purchase";
export function priceOf(name: string) {
  return (
    (
      { Indigo: 25, Lime: 35, Scarlet: 50, Pearl: 70 } as Record<string, number>
    )[name] ?? 0
  );
}
export const designs = [
  "Emerald",
  "Sunrise",
  "Zobo",
  "Ice",
  "Onyx",
  "Coral",
  "Lagoon",
  "Honey",
  "Indigo",
  "Lime",
  "Scarlet",
  "Pearl",
].map((name, i) => ({
  name,
  color: [
    "#009461",
    "#ff6022",
    "#970950",
    "#52c8ff",
    "#182437",
    "#ff637d",
    "#106dec",
    "#ffd433",
    "#7030cc",
    "#9add23",
    "#ed1938",
    "#f6fcff",
  ][i],
  trim: [
    "#ffffff",
    "#ffe133",
    "#fec1ff",
    "#092744",
    "#ffcf44",
    "#792441",
    "#70ffe8",
    "#392353",
    "#ff9748",
    "#183a22",
    "#f9f0d7",
    "#1747d8",
  ][i],
  pattern: i % 3,
  shape: Math.floor(i / 3) % 2,
}));
export function BallLab({
  ball,
  save,
  store,
  back,
}: {
  ball: BallDesign;
  save: (b: BallDesign) => void;
  store: Store;
  back: () => void;
}) {
  const [order, ask] = useState<{
    name: string;
    cost: number;
    buy: () => void;
  }>();
  function choose(name: string, cost: number, design: BallDesign) {
    if (!cost || store.owned.includes(name)) set(design);
    else
      ask({
        name,
        cost,
        buy: () => {
          if (store.buy(name, cost)) set(design);
        },
      });
  }
  const [b, set] = useState(ball),
    [trim, toggle] = useState(false);
  return (
    <View
      style={{
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        gap: 14,
        padding: 14,
      }}
    >
      <View style={{ width: "31%", alignItems: "center", gap: 10 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
          <Text style={letter(19, "white")}>Ball lab</Text>
          <Wallet small />
        </View>
        <View
          style={{
            width: 112,
            height: b.shape === 1 ? 88 : 112,
            borderRadius: b.shape === 2 ? 10 : 70,
            backgroundColor: b.color,
            transform: [{ rotate: "-18deg" }],
            overflow: "hidden",
            justifyContent: "center",
            gap: 14,
            borderWidth: 3,
            borderColor: ink,
          }}
        >
          {b.pattern !== 2 && (
            <View
              style={{
                height: b.pattern === 1 ? 10 : 24,
                backgroundColor: b.trim,
              }}
            />
          )}
          {b.pattern === 1 && (
            <View style={{ height: 10, backgroundColor: b.trim }} />
          )}
          {b.pattern >= 2 &&
            Array.from({ length: 6 }, (_, i) => (
              <View
                key={i}
                style={{
                  backgroundColor: b.trim,
                  width: 16,
                  height: 16,
                  borderRadius: 12,
                  position: "absolute",
                  left: 45 + 34 * Math.cos((i * Math.PI) / 3),
                  top:
                    (b.shape === 1 ? 34 : 45) +
                    28 * Math.sin((i * Math.PI) / 3),
                }}
              />
            ))}
        </View>
        <Text style={letter(13, "white")}>Cosmetic only</Text>
        {button("Equip ball", () => save(b), gold)}
        {button("Back", back, lilac)}
      </View>
      <ScrollView
        contentContainerStyle={{
          gap: 9,
          padding: 12,
          borderRadius: 24,
          backgroundColor: "#fff7df",
        }}
      >
        <Text style={letter(17)}>Choose a design or mix your own</Text>
        <View style={row}>
          {designs.map(({ name, ...d }) => (
            <Tap
              key={name}
              accessibilityLabel={name}
              onPress={() => choose(name, priceOf(name), d)}
              style={{
                padding: 4,
                width: 70,
                borderRadius: 16,
                backgroundColor: b.color === d.color ? gold : "white",
              }}
            >
              <View
                style={{
                  width: 40,
                  height: d.shape ? 31 : 40,
                  backgroundColor: d.color,
                  borderRadius: 25,
                  alignItems: "center",
                  justifyContent: "center",
                  overflow: "hidden",
                  gap: 4,
                  transform: [{ rotate: "-25deg" }],
                }}
              >
                {d.pattern === 2 ? (
                  <View style={{ flexDirection: "row", gap: 4 }}>
                    {[0, 1, 2].map((i) => (
                      <View
                        key={i}
                        style={{
                          width: 7,
                          height: 7,
                          borderRadius: 4,
                          backgroundColor: d.trim,
                        }}
                      />
                    ))}
                  </View>
                ) : (
                  Array.from({ length: d.pattern + 1 }, (_, i) => (
                    <View
                      key={i}
                      style={{
                        backgroundColor: d.trim,
                        width: 44,
                        height: d.pattern ? 4 : 10,
                      }}
                    />
                  ))
                )}
              </View>
              <Text style={letter(12)}>{name}</Text>
              {!!priceOf(name) && !store.owned.includes(name) && (
                <Text style={letter(10)}>🔒 {priceOf(name)}</Text>
              )}
            </Tap>
          ))}
        </View>
        {[
          ["Round", "Oval", "Cube"],
          ["Stripe", "Twin", "Dots", "Orbit"],
        ].map((list, j) => (
          <View key={j} style={row}>
            {list.map((name, i) => {
              const price = name === "Cube" ? 40 : name === "Orbit" ? 65 : 0,
                locked = price && !store.owned.includes(name),
                k = j ? "pattern" : "shape";
              return (
                <View key={name}>
                  {button(
                    locked ? name + " • " + price : name,
                    () => {
                      choose(name, price, { ...b, [k]: i });
                    },
                    b[k] === i ? gold : lilac,
                    14,
                  )}
                </View>
              );
            })}
          </View>
        ))}
        <View style={row}>
          {button("Body", () => toggle(false), trim ? "white" : mint)}
          {button("Pattern", () => toggle(true), trim ? mint : "white")}
        </View>
        <Palette
          key={String(trim)}
          value={trim ? b.trim : b.color}
          change={(c) => set({ ...b, [trim ? "trim" : "color"]: c })}
        />
      </ScrollView>
      {order && (
        <Purchase {...order} coins={store.coins} close={() => ask(undefined)} />
      )}
    </View>
  );
}
