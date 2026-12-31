import React from "react";
import { View, Text } from "react-native";
import { letter, gold, lilac, button } from "../ui";
import { line, panel, veil } from "./Hub";
import { Pop } from "./Party";
export function Purchase({
  name,
  cost,
  coins,
  buy,
  close,
}: {
  name: string;
  cost: number;
  coins: number;
  buy: () => void;
  close: () => void;
}) {
  return (
    <View style={veil}>
      <Pop style={panel}>
        <Text style={letter(22)}>Buy {name}?</Text>
        <Text style={letter(15)}>
          {cost} coins • You have {coins}
        </Text>
        {coins < cost && (
          <Text style={letter(15, "#ad1542")}>Not enough coins</Text>
        )}
        <View style={line}>
          {button("Cancel", close, lilac)}
          {button(
            "Confirm purchase",
            () => {
              buy();
              close();
            },
            gold,
            14,
            coins < cost,
          )}
        </View>
      </Pop>
    </View>
  );
}
