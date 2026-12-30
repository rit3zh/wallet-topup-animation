import { SymbolView } from "expo-symbols";
import type { FC } from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import {
  KEYPAD_ACTIONS,
  KEYPAD_HALO_SIZE,
  KEYPAD_ICON_SIZE,
  KEYPAD_PRESS_IN,
  KEYPAD_PRESS_OUT,
} from "@/constants/components/keypad.const";
import { PALETTE } from "@/constants/palette.const";
import { FONT_TEXT } from "@/constants/typography.const";
import { registerComponent } from "@/utils/register-component.util";

import type { IKeyButton } from "./interface";

const KeyButtonBase: FC<IKeyButton> = ({ value, onPress }) => {
  const pressed = useSharedValue(0);
  const haloStyle = useAnimatedStyle(() => ({
    opacity: pressed.get(),
    transform: [{ scale: 0.7 + pressed.get() * 0.3 }],
  }));
  const glyphStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 - pressed.get() * 0.12 }],
  }));

  return (
    <Pressable
      testID={`key-${value}`}
      accessibilityRole="button"
      accessibilityLabel={value === "delete" ? "Delete" : value}
      style={styles.key}
      accessibilityActions={KEYPAD_ACTIONS}
      onAccessibilityAction={() => onPress(value)}
      onPressIn={() => {
        pressed.set(withTiming(1, KEYPAD_PRESS_IN));
        onPress(value);
      }}
      onPressOut={() => pressed.set(withTiming(0, KEYPAD_PRESS_OUT))}
    >
      <Animated.View style={[styles.halo, haloStyle]} />
      <Animated.View style={glyphStyle}>
        {value === "delete" ? (
          <SymbolView
            name={{ ios: "delete.left", android: "backspace", web: "backspace" }}
            tintColor={PALETTE.text}
            size={KEYPAD_ICON_SIZE}
          />
        ) : (
          <Text style={styles.digit}>{value}</Text>
        )}
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  key: { flex: 1, alignItems: "center", justifyContent: "center" },
  halo: {
    position: "absolute",
    width: KEYPAD_HALO_SIZE,
    height: KEYPAD_HALO_SIZE,
    borderRadius: KEYPAD_HALO_SIZE / 2,
    backgroundColor: PALETTE.keyHalo,
  },
  digit: {
    color: PALETTE.text,
    fontFamily: FONT_TEXT,
    fontSize: 30,
    fontWeight: "500",
  },
});

const KeyButton = registerComponent("KeyButton", KeyButtonBase);

export { KeyButton };
