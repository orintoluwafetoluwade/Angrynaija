import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  PanResponder,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { COLORS, Level } from "../data/levels";

type Props = {
  level: Level;
  paused: boolean;
  onClear: (shotsLeft: number) => void;
  onFail: () => void;
  onImpact: () => void;
};

type BlockMotion = {
  fall: Animated.Value;
  sway: Animated.Value;
};

const GameScene = function GameScene({ level, paused, onClear, onFail, onImpact }: Props) {
  const { width } = useWindowDimensions();
  const [charges, setCharges] = useState(level.balls);
  const [cleared, setCleared] = useState<number[]>([]);
  const [isComplete, setIsComplete] = useState(false);
  const [viewMode, setViewMode] = useState<"front" | "side">("front");
  const viewProgress = useRef(new Animated.Value(0)).current;
  const cameraX = useRef(new Animated.Value(0)).current;
  const shotProgress = useRef(new Animated.Value(0)).current;
  const pull = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const launching = useRef(false);
  const motions = useMemo<BlockMotion[]>(
    () => level.targets.map(() => ({ fall: new Animated.Value(0), sway: new Animated.Value(0) })),
    [level.id, level.targets.length]
  );
  const clearedRef = useRef<number[]>([]);
  const completeRef = useRef(false);

  useEffect(() => {
    setCharges(level.balls);
    setCleared([]);
    setIsComplete(false);
    setViewMode("front");
    viewProgress.setValue(0);
    clearedRef.current = [];
    completeRef.current = false;
    cameraX.setValue(0);
    shotProgress.setValue(0);
    pull.setValue({ x: 0, y: 0 });
    launching.current = false;
    motions.forEach((motion) => {
      motion.fall.setValue(0);
      motion.sway.setValue(0);
    });
  }, [level.id]);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => false,
        onMoveShouldSetPanResponder: () => false,
        onPanResponderMove: (_event, gesture) => {
          cameraX.setValue(Math.max(-42, Math.min(42, gesture.dx * 0.35)));
        },
        onPanResponderRelease: () => {
          Animated.spring(cameraX, { toValue: 0, useNativeDriver: true, speed: 5, bounciness: 5 }).start();
        },
      }),
    [paused, cameraX]
  );

  const launchCartoonShot = (dragX: number, dragY: number) => {
    if (paused || isComplete || charges <= 0 || launching.current) return;
    const available = level.targets.map((_, index) => index).filter((index) => !clearedRef.current.includes(index));
    if (!available.length) return;
    launching.current = true;
    const shotsAfterThis = charges - 1;
    setCharges((value) => Math.max(0, value - 1));
    shotProgress.setValue(0);
    onImpact();

    Animated.timing(shotProgress, {
      toValue: 1,
      duration: 680,
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (!finished) { launching.current = false; return; }
      // Aim vertically at a row and horizontally across that row. A stronger
      // pull creates a wider cartoon impact combo, but every hit is still
      // resolved against the remaining blocks in the chosen area.
      const pullStrength = Math.abs(dragX);
      const batchSize = pullStrength >= 42 ? 3 : pullStrength >= 28 ? 2 : 1;
      const rowCount = Math.max(1, level.layout.length);
      const aimedY = Math.max(-52, Math.min(22, dragY));
      const aimedRow = Math.round(((22 - aimedY) / 74) * (rowCount - 1));
      const rowSizes = level.layout;
      const rowSize = rowSizes[aimedRow] ?? 1;
      const aimedColumn = Math.round(
        Math.max(0, Math.min(1, (Math.abs(dragX) - 18) / 36)) * Math.max(0, rowSize - 1)
      );
      const coordinates: { index: number; row: number; column: number }[] = [];
      let blockIndex = 0;
      rowSizes.forEach((count, row) => {
        for (let column = 0; column < count; column += 1) {
          coordinates.push({ index: blockIndex, row, column });
          blockIndex += 1;
        }
      });
      const selected = [...available]
        .sort((a, b) => {
          const pointA = coordinates[a];
          const pointB = coordinates[b];
          const distanceA = Math.abs(pointA.row - aimedRow) * 1.35 + Math.abs(pointA.column - aimedColumn);
          const distanceB = Math.abs(pointB.row - aimedRow) * 1.35 + Math.abs(pointB.column - aimedColumn);
          return distanceA - distanceB;
        })
        .slice(0, batchSize);
      const nextCleared = [...clearedRef.current, ...selected];
      clearedRef.current = nextCleared;
      setCleared(nextCleared);
      const animations = selected.map((index, order) =>
        Animated.sequence([
          Animated.delay(order * 85),
          Animated.parallel([
            Animated.timing(motions[index].fall, { toValue: 1, duration: 520, useNativeDriver: true }),
            Animated.timing(motions[index].sway, { toValue: order % 2 === 0 ? 1 : -1, duration: 520, useNativeDriver: true }),
          ]),
        ])
      );
      onImpact();
      Animated.parallel(animations).start(() => {
        shotProgress.setValue(0);
        launching.current = false;
        if (nextCleared.length >= level.targets.length && !completeRef.current) {
          completeRef.current = true;
          setIsComplete(true);
          onClear(shotsAfterThis);
        } else if (shotsAfterThis <= 0) {
          onFail();
        }
      });
    });
  };

  const launcherResponder = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => !paused && !isComplete && charges > 0,
    onMoveShouldSetPanResponder: () => !paused && !isComplete && charges > 0,
    onPanResponderMove: (_event, gesture) => {
      pull.setValue({
        x: Math.max(-54, Math.min(8, gesture.dx)),
        y: Math.max(-52, Math.min(22, gesture.dy)),
      });
    },
    onPanResponderRelease: (_event, gesture) => {
      const draggedBack = gesture.dx < -18 || gesture.dy > 16;
      Animated.spring(pull, { toValue: { x: 0, y: 0 }, useNativeDriver: true, speed: 16, bounciness: 5 }).start();
      if (draggedBack) launchCartoonShot(gesture.dx, gesture.dy);
    },
    onPanResponderTerminate: () => {
      Animated.spring(pull, { toValue: { x: 0, y: 0 }, useNativeDriver: true }).start();
    },
  }), [paused, isComplete, charges, level.id]);

  const blockWidth = Math.max(68, Math.min(118, (width - 150) / 4));
  const sideOffset = viewProgress.interpolate({ inputRange: [0, 1], outputRange: [0, 18] });
  const sideScale = viewProgress.interpolate({ inputRange: [0, 1], outputRange: [1, 0.92] });
  const targetRows = useMemo(() => {
    let offset = 0;
    return level.layout.map((count) => {
      const row = level.targets.slice(offset, offset + count).map((target, index) => ({ target, index: offset + index }));
      offset += count;
      return row;
    });
  }, [level.id]);

  return (
    <View style={[styles.root, { backgroundColor: level.sky }]} {...panResponder.panHandlers}>
      <View style={styles.sun} />
      <View style={styles.cloudOne}><View style={styles.cloudPuff} /><View style={styles.cloudPuffSmall} /></View>
      <View style={styles.cloudTwo}><View style={styles.cloudPuff} /><View style={styles.cloudPuffSmall} /></View>
      <Animated.View style={[styles.landscape, { transform: [{ translateX: cameraX }] }]}>
        <View style={styles.hills}>
          <View style={[styles.hill, styles.hillOne]} />
          <View style={[styles.hill, styles.hillTwo]} />
          <View style={[styles.hill, styles.hillThree]} />
        </View>
        <View style={styles.ground}>
          <View style={styles.grassLine} />
        </View>
        <View style={styles.structureArea}>
          <View style={styles.structureHeader}>
            <Text style={styles.structureEyebrow}>COMMUNITY CHALLENGE</Text>
            <Text style={styles.structureTitle}>{level.title}</Text>
            <Text style={styles.structureSubtitle}>{level.subtitle}</Text>
          </View>
          <View style={styles.blocks}>
            {targetRows.map((row, rowIndex) => (
              <Animated.View key={level.id + "-row-" + rowIndex} style={[styles.blockRow, viewMode === "side" && styles.sideBlockRow, { transform: [{ translateX: Animated.multiply(sideOffset, rowIndex) }, { scaleX: sideScale }] }]}>
                {row.map(({ target, index }) => {
                  const motion = motions[index];
                  const rotate = motion.sway.interpolate({
                    inputRange: [-1, 1],
                    outputRange: ["-30deg", "30deg"],
                  });
                  const translateY = motion.fall.interpolate({ inputRange: [0, 1], outputRange: [0, 180] });
                  const translateX = motion.sway.interpolate({ inputRange: [-1, 1], outputRange: [-44, 44] });
                  const opacity = motion.fall.interpolate({ inputRange: [0, 0.72, 1], outputRange: [1, 1, 0] });
                  return (
                    <Animated.View
                      key={level.id + "-" + index}
                      style={[
                        styles.block,
                        { width: blockWidth, backgroundColor: COLORS[target.kind], opacity },
                        viewMode === "side" && styles.sideBlock,
                        { transform: [{ translateY }, { translateX }, { rotate }] },
                      ]}
                    >
                      {viewMode === "side" && <><View style={styles.blockSideFace} /><View style={styles.blockBottomFace} /></>}
                      <View style={styles.blockShine} />
                      <Text style={styles.blockText}>{target.label}</Text>
                    </Animated.View>
                  );
                })}
              </Animated.View>
            ))}
          </View>
        </View>
        <View style={styles.decorPalmLeft}><View style={styles.palmTrunk} /><Text style={styles.palmLeaves}>✦</Text></View>
        <View style={styles.decorPalmRight}><View style={styles.palmTrunk} /><Text style={styles.palmLeaves}>✦</Text></View>
      </Animated.View>

      <View style={styles.viewSwitch}>
        <Text style={styles.viewSwitchLabel}>VIEW</Text>
        <View style={styles.viewSwitchButtons}>
          <Text onPress={() => { setViewMode("front"); Animated.spring(viewProgress, { toValue: 0, useNativeDriver: true }).start(); }} style={[styles.viewButton, viewMode === "front" && styles.viewButtonActive]}>FRONT</Text>
          <Text onPress={() => { setViewMode("side"); Animated.spring(viewProgress, { toValue: 1, useNativeDriver: true }).start(); }} style={[styles.viewButton, viewMode === "side" && styles.viewButtonActive]}>SIDE</Text>
        </View>
      </View>
      <View style={styles.hud}>
        <View>
          <Text style={styles.hudEyebrow}>CATAPULT SHOTS</Text>
          <Text style={styles.hudValue}>{charges}</Text>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${(cleared.length / level.targets.length) * 100}%` }]} />
        </View>
        <Text style={styles.progressText}>{cleared.length}/{level.targets.length} cleared</Text>
      </View>

      <View style={styles.controls}>
        <Text style={styles.swipeHint}>DRAG THE CATAPULT BAND BACK, THEN RELEASE</Text>
        <View style={styles.launcherZone} {...launcherResponder.panHandlers}>
          <View style={styles.catapultBase} />
          <View style={styles.catapultArm} />
          <View style={styles.catapultForkLeft} />
          <View style={styles.catapultForkRight} />
          <Animated.View style={[styles.catapultBand, { transform: [{ translateX: pull.x }, { translateY: pull.y }] }]} />
          <Animated.View
            pointerEvents="none"
            style={[
              styles.cartoonShot,
              {
                opacity: shotProgress.interpolate({ inputRange: [0, 0.06, 0.82, 1], outputRange: [0, 1, 1, 0] }),
                transform: [
                  { translateX: shotProgress.interpolate({ inputRange: [0, 0.45, 1], outputRange: [0, width * 0.27, width * 0.62] }) },
                  { translateY: shotProgress.interpolate({ inputRange: [0, 0.35, 0.72, 1], outputRange: [0, -112, -76, 20] }) },
                  { scale: shotProgress.interpolate({ inputRange: [0, 0.1, 1], outputRange: [0.5, 1, 0.7] }) },
                ],
              },
            ]}
          >
            <Text style={styles.shotEmoji}>⚡</Text>
          </Animated.View>
        </View>
      </View>
      {paused && <View pointerEvents="none" style={styles.pauseShade}><Text style={styles.pauseText}>PAUSED</Text></View>}
      {isComplete && <View pointerEvents="none" style={styles.completeTag}><Text style={styles.completeText}>ALL ISSUES CLEARED!</Text></View>}
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, overflow: "hidden" },
  landscape: { flex: 1, overflow: "hidden" },
  sun: { position: "absolute", width: 112, height: 112, borderRadius: 56, backgroundColor: "#FFE6A6", opacity: 0.9, top: 22, right: 58 },
  cloudOne: { position: "absolute", top: 70, left: "18%", flexDirection: "row", alignItems: "center" },
  cloudTwo: { position: "absolute", top: 118, right: "20%", flexDirection: "row", alignItems: "center", transform: [{ scale: 0.75 }] },
  cloudPuff: { width: 48, height: 22, borderRadius: 18, backgroundColor: "#FFFFFFA8" },
  cloudPuffSmall: { width: 28, height: 18, borderRadius: 15, backgroundColor: "#FFFFFFA8", marginLeft: -9, marginTop: -9 },
  hills: { position: "absolute", left: 0, right: 0, bottom: 48, height: 116 },
  hill: { position: "absolute", bottom: 0, width: 280, height: 94, borderTopLeftRadius: 150, borderTopRightRadius: 150, backgroundColor: "#6D9B78" },
  hillOne: { left: -80 },
  hillTwo: { left: "32%", height: 78, backgroundColor: "#80A77B" },
  hillThree: { right: -95, height: 112, backgroundColor: "#65916F" },
  ground: { position: "absolute", left: 0, right: 0, bottom: 0, height: 58, backgroundColor: "#D7B57B" },
  grassLine: { height: 8, backgroundColor: "#5C965B", borderBottomWidth: 2, borderBottomColor: "#A6C878" },
  structureArea: { flex: 1, justifyContent: "center", alignItems: "center", paddingTop: 44, paddingBottom: 65 },
  structureHeader: { alignItems: "center", marginBottom: 14, paddingHorizontal: 20 },
  structureEyebrow: { color: "#F1B642", fontSize: 9, fontWeight: "900", letterSpacing: 2 },
  structureTitle: { color: "#173047", fontSize: 26, fontWeight: "900", marginTop: 3 },
  structureSubtitle: { color: "#29445B", fontSize: 11, marginTop: 3, textAlign: "center" },
  blocks: { width: "92%", justifyContent: "flex-end", alignItems: "center", gap: 5, paddingBottom: 6 },
  sideBlockRow: { marginBottom: 3 },
  blockRow: { width: "100%", flexDirection: "row", justifyContent: "center", alignItems: "flex-end", gap: 7 },
  block: { minHeight: 48, borderRadius: 8, paddingHorizontal: 7, paddingVertical: 9, justifyContent: "center", alignItems: "center", borderWidth: 2, borderColor: "#FFFFFF85", overflow: "visible", shadowColor: "#263A2C", shadowOpacity: 0.22, shadowRadius: 4, shadowOffset: { width: 0, height: 4 }, elevation: 3 },
  sideBlock: { marginRight: 7, marginBottom: 7, borderRadius: 5 },
  blockSideFace: { position: "absolute", zIndex: -1, top: 3, bottom: -7, right: -8, width: 8, backgroundColor: "#263A3C", borderTopRightRadius: 3, borderBottomRightRadius: 3 },
  blockBottomFace: { position: "absolute", zIndex: -1, left: 3, right: -7, bottom: -8, height: 8, backgroundColor: "#263A3C", borderBottomLeftRadius: 3, borderBottomRightRadius: 3 },
  blockShine: { position: "absolute", top: 0, left: 0, right: 0, height: 6, backgroundColor: "#FFFFFF38" },
  blockText: { color: "#FFFFFF", fontSize: 9, fontWeight: "900", letterSpacing: 0.25, textAlign: "center" },
  decorPalmLeft: { position: "absolute", bottom: 42, left: 28, alignItems: "center" },
  decorPalmRight: { position: "absolute", bottom: 42, right: 30, alignItems: "center" },
  palmTrunk: { width: 8, height: 55, borderRadius: 5, backgroundColor: "#805332", transform: [{ rotate: "-7deg" }] },
  palmLeaves: { position: "absolute", top: -18, color: "#367D4D", fontSize: 34, fontWeight: "900" },
  viewSwitch: { position: "absolute", top: 76, right: 14, zIndex: 20, alignItems: "flex-end", gap: 4 },
  viewSwitchLabel: { color: "#173047", fontSize: 8, fontWeight: "900", letterSpacing: 1.2 },
  viewSwitchButtons: { flexDirection: "row", padding: 3, borderRadius: 10, backgroundColor: "#142538D9", gap: 3 },
  viewButton: { overflow: "hidden", color: "#FFFFFFA8", fontSize: 9, fontWeight: "900", letterSpacing: 0.7, paddingHorizontal: 11, paddingVertical: 7, borderRadius: 7 },
  viewButtonActive: { color: "#142538", backgroundColor: "#F1B642" },
  hud: { position: "absolute", top: 12, left: 14, right: 14, flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: "#142538D9", borderRadius: 12, paddingHorizontal: 13, paddingVertical: 8 },
  hudEyebrow: { color: "#F1B642", fontSize: 8, fontWeight: "900", letterSpacing: 1 },
  hudValue: { color: "#FFFFFF", fontSize: 21, fontWeight: "900", lineHeight: 23 },
  progressTrack: { flex: 1, height: 7, borderRadius: 8, backgroundColor: "#FFFFFF35", overflow: "hidden" },
  progressFill: { height: "100%", backgroundColor: "#F1B642", borderRadius: 8 },
  progressText: { color: "#FFFFFF", fontSize: 9, fontWeight: "800" },
  controls: { position: "absolute", bottom: 8, left: 0, right: 0, alignItems: "center", gap: 5 },
  swipeHint: { color: "#173047", fontSize: 8, fontWeight: "900", letterSpacing: 1.5 },
  launcherZone: { width: 170, height: 104, alignItems: "center", justifyContent: "flex-end" },
  catapultBase: { position: "absolute", bottom: 0, width: 92, height: 16, borderRadius: 10, backgroundColor: "#79502F", borderWidth: 2, borderColor: "#B9864D" },
  catapultArm: { position: "absolute", bottom: 12, width: 12, height: 78, borderRadius: 8, backgroundColor: "#98643A", transform: [{ rotate: "18deg" }] },
  catapultForkLeft: { position: "absolute", bottom: 60, left: 49, width: 9, height: 31, borderRadius: 6, backgroundColor: "#98643A", transform: [{ rotate: "-24deg" }] },
  catapultForkRight: { position: "absolute", bottom: 60, right: 49, width: 9, height: 31, borderRadius: 6, backgroundColor: "#98643A", transform: [{ rotate: "24deg" }] },
  catapultBand: { position: "absolute", bottom: 61, width: 44, height: 5, borderRadius: 4, backgroundColor: "#4A3340", transform: [{ rotate: "-18deg" }] },
  cartoonShot: { position: "absolute", left: 70, bottom: 58, width: 34, height: 34, borderRadius: 17, backgroundColor: "#F1B642", borderWidth: 3, borderColor: "#FFF0BD", alignItems: "center", justifyContent: "center" },
  shotEmoji: { color: "#263447", fontSize: 17, fontWeight: "900" },
  pauseShade: { ...StyleSheet.absoluteFillObject, backgroundColor: "#0C172677", alignItems: "center", justifyContent: "center" },
  pauseText: { color: "#FFFFFF", fontSize: 32, fontWeight: "900", letterSpacing: 3 },
  completeTag: { position: "absolute", top: "42%", alignSelf: "center", backgroundColor: "#142538E8", borderRadius: 12, paddingHorizontal: 18, paddingVertical: 11 },
  completeText: { color: "#F1B642", fontSize: 15, fontWeight: "900", letterSpacing: 1.2 },
});

export default GameScene;
