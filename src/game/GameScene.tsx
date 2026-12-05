import React, { forwardRef, useEffect, useImperativeHandle } from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { COLORS, Level } from "../data/levels";

export type GameSceneHandle = { pull: (dx: number, dy: number) => void; camera: (dx: number, dy: number) => void; release: (dx: number, dy: number) => void; reset: () => void };
type Props = {
  level: Level;
  paused: boolean;
  onBalls: (n: number) => void;
  onClear: () => void;
  onImpact: () => void;
};

const GameScene = forwardRef<GameSceneHandle, Props>(function GameScene({ level, paused, onBalls, onClear }, ref) {
  useImperativeHandle(ref, () => ({ pull: () => {}, camera: () => {}, release: () => {}, reset: () => {} }), []);
  useEffect(() => { onBalls(level.balls); }, [level.id, level.balls, onBalls]);

  return (
    <View style={[styles.root, { backgroundColor: level.sky }]}>
      <View style={styles.sun} />
      <View style={styles.hills}>
        <View style={[styles.hill, styles.hillOne]} />
        <View style={[styles.hill, styles.hillTwo]} />
        <View style={[styles.hill, styles.hillThree]} />
      </View>
      <View style={styles.ground} />
      <View style={styles.content}>
        <Text style={styles.eyebrow}>CHALLENGE OVERVIEW</Text>
        <Text style={styles.title}>{level.title}</Text>
        <Text style={styles.subtitle}>{level.subtitle}</Text>
        <ScrollView contentContainerStyle={styles.blocks} showsVerticalScrollIndicator={false}>
          {level.targets.map((target, index) => (
            <View key={level.id + "-" + index} style={[styles.block, { backgroundColor: COLORS[target.kind] }]}>
              <Text style={styles.blockText}>{target.label}</Text>
            </View>
          ))}
        </ScrollView>
        {paused ? (
          <Text style={styles.paused}>CHALLENGE PAUSED</Text>
        ) : (
          <Text style={styles.note}>Review the issues in this challenge, then continue when ready.</Text>
        )}
        <Text onPress={onClear} accessibilityRole="button" style={styles.continue}>CONTINUE</Text>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  root: { flex: 1, overflow: "hidden", justifyContent: "center" },
  sun: { position: "absolute", width: 130, height: 130, borderRadius: 65, backgroundColor: "#FFE6A6", opacity: 0.8, top: 18, right: 48 },
  hills: { position: "absolute", left: 0, right: 0, bottom: 52, height: 100 },
  hill: { position: "absolute", bottom: 0, width: 230, height: 90, borderTopLeftRadius: 140, borderTopRightRadius: 140, backgroundColor: "#6D9B78" },
  hillOne: { left: -60 },
  hillTwo: { left: "34%", height: 72, backgroundColor: "#80A77B" },
  hillThree: { right: -80, height: 112, backgroundColor: "#65916F" },
  ground: { position: "absolute", left: 0, right: 0, bottom: 0, height: 58, backgroundColor: "#D7B57B", borderTopWidth: 5, borderTopColor: "#5C965B" },
  content: { alignSelf: "center", width: "90%", maxWidth: 760, maxHeight: "88%", backgroundColor: "#142538E8", borderRadius: 18, padding: 18, borderWidth: 1, borderColor: "#FFFFFF35" },
  eyebrow: { color: "#F1B642", fontSize: 9, fontWeight: "900", letterSpacing: 2 },
  title: { color: "#F6F2E9", fontSize: 25, fontWeight: "900", marginTop: 4 },
  subtitle: { color: "#C8D2DF", fontSize: 12, marginTop: 4, marginBottom: 12 },
  blocks: { flexDirection: "row", flexWrap: "wrap", gap: 8, paddingBottom: 10 },
  block: { minWidth: 105, minHeight: 42, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 10, justifyContent: "center", borderWidth: 1, borderColor: "#FFFFFF55" },
  blockText: { color: "#FFFFFF", fontSize: 9, fontWeight: "900", letterSpacing: 0.4, textAlign: "center" },
  note: { color: "#C8D2DF", fontSize: 10, marginTop: 4 },
  paused: { color: "#F1B642", fontSize: 11, fontWeight: "900", marginTop: 4 },
  continue: { alignSelf: "flex-start", overflow: "hidden", backgroundColor: "#F1B642", color: "#182435", fontSize: 11, fontWeight: "900", letterSpacing: 1, paddingHorizontal: 18, paddingVertical: 11, borderRadius: 9, marginTop: 12 }
});

export default GameScene;
