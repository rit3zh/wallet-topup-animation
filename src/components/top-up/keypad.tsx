import { SymbolView } from "expo-symbols";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { colors, fonts } from "./constants";

const ROWS = [
  ["1", "2", "3"],
  ["4", "5", "6"],
  ["7", "8", "9"],
  [".", "0", "delete"],
] as const;

export type Key = (typeof ROWS)[number][number];

/** A key answers the finger at once, and lets go of it slowly. */
const pressIn = { duration: 110, easing: Easing.out(Easing.cubic) };
const pressOut = { duration: 380, easing: Easing.out(Easing.cubic) };

const KeyButton = ({
  value,
  onPress,
}: {
  value: Key;
  onPress: (key: Key) => void;
}) => {
  const pressed = useSharedValue(0);
  const halo = useAnimatedStyle(() => ({
    opacity: pressed.get(),
    transform: [{ scale: 0.7 + pressed.get() * 0.3 }],
  }));
  const glyph = useAnimatedStyle(() => ({
    transform: [{ scale: 1 - pressed.get() * 0.12 }],
  }));

  return (
    <Pressable
      testID={`key-${value}`}
      accessibilityRole="button"
      accessibilityLabel={value === "delete" ? "Delete" : value}
      style={styles.key}
      onPressIn={() => pressed.set(withTiming(1, pressIn))}
      onPressOut={() => pressed.set(withTiming(0, pressOut))}
      onPress={() => onPress(value)}
    >
      <Animated.View style={[styles.halo, halo]} />
      <Animated.View style={glyph}>
        {value === "delete" ? (
          <SymbolView
            name={{ ios: "delete.left", android: "backspace", web: "backspace" }}
            tintColor={colors.text}
            size={24}
          />
        ) : (
          <Text style={styles.digit}>{value}</Text>
        )}
      </Animated.View>
    </Pressable>
  );
};

export const Keypad = ({ onPress }: { onPress: (key: Key) => void }) => (
  <View style={styles.pad}>
    {ROWS.map((row) => (
      <View key={row[0]} style={styles.row}>
        {row.map((value) => (
          <KeyButton key={value} value={value} onPress={onPress} />
        ))}
      </View>
    ))}
  </View>
);

const styles = StyleSheet.create({
  pad: { flex: 1, maxHeight: 304, justifyContent: "space-between" },
  row: { flex: 1, flexDirection: "row" },
  key: { flex: 1, alignItems: "center", justifyContent: "center" },
  halo: {
    position: "absolute",
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: "rgba(255, 255, 255, 0.08)",
  },
  digit: {
    color: colors.text,
    fontFamily: fonts.text,
    fontSize: 30,
    fontWeight: "500",
  },
});
