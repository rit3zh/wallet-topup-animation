import { GlassView } from "expo-glass-effect";
import { useEffect } from "react";
import { Pressable, StyleSheet } from "react-native";
import Animated, {
  Easing,
  interpolateColor,
  type SharedValue,
  useAnimatedProps,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import { colors, fonts } from "./constants";
import { hasGlass } from "./glass";

const AnimatedGlass = Animated.createAnimatedComponent(GlassView);

/** Without an amount it is dark clear glass, which then fills with white. */
const unlit = hasGlass ? colors.glassTint : colors.buttonDisabled;

const fill = { duration: 320, easing: Easing.out(Easing.cubic) };
// The mass is spelled out: Reanimated's default of 4 makes these bounce.
const pressIn = { mass: 1, stiffness: 420, damping: 38 };
const pressOut = { mass: 1, stiffness: 260, damping: 28 };

type Props = {
  /** There is an amount to add. */
  ready: boolean;
  disabled: boolean;
  /** 1 while the button is held down. */
  press: SharedValue<number>;
  onPress: () => void;
  /** Whether a released button comes back up. */
  shouldRelease: () => boolean;
};

export const ContinueButton = ({
  ready,
  disabled,
  press,
  onPress,
  shouldRelease,
}: Props) => {
  const lit = useSharedValue(ready ? 1 : 0);

  useEffect(() => {
    lit.set(withTiming(ready ? 1 : 0, fill));
  }, [lit, ready]);

  const color = useDerivedValue(() =>
    interpolateColor(
      press.get(),
      [0, 1],
      [
        interpolateColor(lit.get(), [0, 1], [unlit, colors.button]),
        colors.buttonPressed,
      ],
    ),
  );
  // The glass carries the color as its tint, so that it keeps its own light.
  const tint = useAnimatedProps(() => ({ tintColor: color.get() }));
  const plain = useAnimatedStyle(() => ({ backgroundColor: color.get() }));
  const scale = useAnimatedStyle(() => ({
    transform: [{ scale: 1 - press.get() * 0.03 }],
  }));
  const textStyle = useAnimatedStyle(() => ({
    color: interpolateColor(
      lit.get(),
      [0, 1],
      [colors.onButtonDisabled, colors.onButton],
    ),
  }));

  const label = (
    <Animated.Text style={[styles.text, textStyle]}>Continue</Animated.Text>
  );

  return (
    <Pressable
      testID="continue"
      accessibilityRole="button"
      disabled={!ready || disabled}
      onPressIn={() => press.set(withSpring(1, pressIn))}
      onPressOut={() => {
        if (shouldRelease()) {
          press.set(withSpring(0, pressOut));
        }
      }}
      onPress={onPress}
    >
      <Animated.View style={scale}>
        {hasGlass ? (
          <AnimatedGlass
            style={styles.button}
            glassEffectStyle="clear"
            colorScheme="dark"
            isInteractive
            animatedProps={tint}
          >
            {label}
          </AnimatedGlass>
        ) : (
          <Animated.View style={[styles.button, plain]}>{label}</Animated.View>
        )}
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    height: 58,
    borderRadius: 29,
    alignItems: "center",
    justifyContent: "center",
  },
  text: { fontFamily: fonts.text, fontSize: 17, fontWeight: "600" },
});
