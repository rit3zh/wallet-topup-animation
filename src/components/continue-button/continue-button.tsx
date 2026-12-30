import { AnimatedGlass } from "@/components/ui/glass";
import {
  CONTINUE_BUTTON_FILL,
  CONTINUE_BUTTON_HEIGHT,
  CONTINUE_BUTTON_PRESS_IN,
  CONTINUE_BUTTON_PRESS_OUT,
  CONTINUE_BUTTON_PRESS_SHRINK,
  CONTINUE_BUTTON_UNLIT,
} from "@/constants/components/continue-button.const";
import { GLASS_AVAILABLE } from "@/constants/components/glass.const";
import { PALETTE } from "@/constants/palette.const";
import { FONT_TEXT } from "@/constants/typography.const";
import { registerComponent } from "@/utils/register-component.util";
import { type FC, useEffect } from "react";
import { Pressable, StyleSheet, TextStyle } from "react-native";
import Animated, {
  interpolateColor,
  useAnimatedProps,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import type { IContinueButton } from "./interface";

const ContinueButtonBase: FC<IContinueButton> = ({
  ready,
  disabled,
  press,
  onPressIn,
  onPress,
  shouldRelease,
}) => {
  const lit = useSharedValue<number>(ready ? 1 : 0);

  useEffect(() => {
    lit.set(withTiming(ready ? 1 : 0, CONTINUE_BUTTON_FILL));
  }, [lit, ready]);

  const color = useDerivedValue(() =>
    interpolateColor(
      press.get(),
      [0, 1],
      [
        interpolateColor(
          lit.get(),
          [0, 1],
          [CONTINUE_BUTTON_UNLIT, PALETTE.button],
        ),
        PALETTE.buttonPressed,
      ],
    ),
  );
  const glassProps = useAnimatedProps(() => ({ tintColor: color.get() }));
  const plainStyle = useAnimatedStyle(() => ({ backgroundColor: color.get() }));
  const scaleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 - press.get() * CONTINUE_BUTTON_PRESS_SHRINK }],
  }));
  const textStyle = useAnimatedStyle<Pick<TextStyle, "color">>(() => ({
    color: interpolateColor(
      lit.get(),
      [0, 1],
      [PALETTE.onButtonDisabled, PALETTE.onButton],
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
      onPressIn={() => {
        press.set(withSpring(1, CONTINUE_BUTTON_PRESS_IN));
        onPressIn();
      }}
      onPressOut={() => {
        if (shouldRelease()) {
          press.set(withSpring(0, CONTINUE_BUTTON_PRESS_OUT));
        }
      }}
      onPress={onPress}
    >
      <Animated.View style={scaleStyle}>
        {GLASS_AVAILABLE ? (
          <AnimatedGlass
            style={styles.button}
            glassEffectStyle="clear"
            colorScheme="dark"
            isInteractive
            animatedProps={glassProps}
          >
            {label}
          </AnimatedGlass>
        ) : (
          <Animated.View style={[styles.button, plainStyle]}>
            {label}
          </Animated.View>
        )}
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    height: CONTINUE_BUTTON_HEIGHT,
    borderRadius: CONTINUE_BUTTON_HEIGHT / 2,
    alignItems: "center",
    justifyContent: "center",
  },
  text: { fontFamily: FONT_TEXT, fontSize: 17, fontWeight: "600" },
});

const ContinueButton = registerComponent("ContinueButton", ContinueButtonBase);
export { ContinueButton };
