import { type FC, memo, useEffect } from "react";
import { StyleSheet } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

import {
  AMOUNT_DIGIT_DROP,
  AMOUNT_DIGIT_FADE_IN,
  AMOUNT_DIGIT_FADE_OUT,
  AMOUNT_DIGIT_SHRINK,
  AMOUNT_FONT_SIZE,
  AMOUNT_HEIGHT,
  AMOUNT_LETTER_SPACING,
  AMOUNT_SLIDE_SPRING,
} from "@/constants/components/amount.const";
import { PALETTE } from "@/constants/palette.const";
import { FONT_TEXT } from "@/constants/typography.const";
import { registerComponent } from "@/utils/register-component.util";

import type { IDigit } from "./interface";

const DigitBase: FC<IDigit> = ({ glyph, onGone }) => {
  const { id, char, left, from, to } = glyph;
  const y = useSharedValue<number>(from);
  const opacity = useSharedValue(from === 0 ? 1 : 0);

  useEffect(() => {
    y.set(withSpring(to, AMOUNT_SLIDE_SPRING));
    if (to === 0) {
      opacity.set(withTiming(1, AMOUNT_DIGIT_FADE_IN));
      return;
    }
    opacity.set(
      withTiming(0, AMOUNT_DIGIT_FADE_OUT, (finished) => {
        "worklet";
        if (finished) {
          scheduleOnRN(onGone, id);
        }
      }),
    );
  }, [id, onGone, opacity, to, y]);

  const digitStyle = useAnimatedStyle(() => ({
    opacity: opacity.get(),
    transform: [
      { translateY: y.get() * AMOUNT_DIGIT_DROP },
      { scale: 1 - Math.abs(y.get()) * AMOUNT_DIGIT_SHRINK },
    ],
  }));

  return (
    <Animated.Text
      allowFontScaling={false}
      style={[styles.digit, { left }, digitStyle]}
    >
      {char}
    </Animated.Text>
  );
};

const styles = StyleSheet.create({
  digit: {
    position: "absolute",
    top: 0,
    color: PALETTE.text,
    fontFamily: FONT_TEXT,
    fontSize: AMOUNT_FONT_SIZE,
    lineHeight: AMOUNT_HEIGHT,
    fontWeight: "600",
    letterSpacing: AMOUNT_LETTER_SPACING,
  },
});

const Digit = registerComponent("Digit", memo(DigitBase));

export { Digit };
