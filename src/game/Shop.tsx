import { Wallet } from "./Wallet";
import React, { useState } from "react";
import { View, ScrollView, Text, useWindowDimensions } from "react-native";
import { letter, gold, blue, lilac, mint, button, ink } from "../ui";
import { line } from "./Hub";
import { designs, priceOf, Store } from "./Studio";
import { Purchase } from "./Purchase";
export function Shop({
  store,
  funds,
  keys,
  daily,
  collect,
  exchange,
  back,
  lab,
  build,
}: {
  store: Store;
  funds: number;
  keys: number;
  daily: boolean;
  collect: () => void;
  exchange: (key: boolean) => void;
  back: () => void;
  lab: () => void;
  build: () => void;
}) {
  const [order, set] = useState<{
    name: string;
    cost: number;
    buy: () => void;
  }>();
  const { width } = useWindowDimensions();
  const card = (
    name: string,
    cost: number,
    color: string,
    buy: () => void,
    owned = false,
    detail = "Permanent unlock",
  ) => (
    <View
      key={name}
      style={{
        width: Math.floor((width - 110) / 3),
        minWidth: 146,
        borderRadius: 21,
        backgroundColor: "#fff9ed",
        padding: 10,
        gap: 6,
        borderBottomWidth: 5,
        borderColor: "#003a37",
      }}
    >
      <View style={{ height: 9, backgroundColor: color, borderRadius: 5 }} />
      <Text style={letter(17)}>{name}</Text>
      <Text style={letter(12)}>{detail}</Text>
      {button(
        owned ? "Owned" : cost + " coins",
        () => set({ name, cost, buy }),
        owned ? mint : gold,
        14,
        owned,
      )}
    </View>
  );
  const cosmetic = (name: string, cost: number, color: string) =>
    card(
      name,
      cost,
      color,
      () => store.buy(name, cost),
      store.owned.includes(name),
    );
  return (
    <View style={{ flex: 1, padding: 10, gap: 9 }}>
      <View style={{ ...line, justifyContent: "space-between" }}>
        {button("‹ Back", back, "white", 14)}
        <Text style={letter(width < 680 ? 18 : 26, "white")}>Street shop</Text>
        <View style={line}>
          <Wallet small={width < 700} />
          <Text
            style={{
              ...letter(width < 700 ? 12 : 14, gold),
              backgroundColor: ink,
              padding: 12,
              borderRadius: 21,
            }}
          >
            {keys} keys • ₦{(funds * 1000).toLocaleString("en-US")}
          </Text>
        </View>
      </View>
      <ScrollView
        contentContainerStyle={{
          gap: 13,
          alignItems: "center",
          paddingBottom: 30,
        }}
      >
        <View style={line}>
          {button(
            daily ? "Collect 40 daily coins" : "Daily coins claimed",
            collect,
            gold,
            14,
            !daily,
          )}
          {button("Ball lab", lab, blue, 14)}
          {button("Wardrobe", build, lilac, 14)}
        </View>
        <View style={{ ...line, flexWrap: "wrap" }}>
          {card(
            "Revival key",
            20,
            blue,
            () => exchange(true),
            false,
            "Continue a race",
          )}
          {card(
            "₦500,000 cash",
            30,
            mint,
            () => exchange(false),
            false,
            "Campaign funds",
          )}
          {cosmetic("Twists", 40, lilac)}
        </View>
        <Text style={letter(20, "white")}>Ball collection</Text>
        <View style={{ ...line, flexWrap: "wrap" }}>
          {designs
            .filter((d) => priceOf(d.name) > 0)
            .map((d) => cosmetic(d.name, priceOf(d.name), d.color))}
          {cosmetic("Cube", 40, blue)}
          {cosmetic("Orbit", 65, lilac)}
        </View>
        <Text style={letter(20, "white")}>Accessories</Text>
        <View style={{ ...line, flexWrap: "wrap" }}>
          {["Dark lenses", "Chain", "Studs", "Full set"].map((name, i) =>
            cosmetic(name, (i + 1) * 15, [blue, gold, mint, lilac][i]),
          )}
        </View>
      </ScrollView>
      {order && (
        <Purchase {...order} coins={store.coins} close={() => set(undefined)} />
      )}
    </View>
  );
}
