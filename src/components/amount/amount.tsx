import { type FC, useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

import {
  AMOUNT_HEIGHT,
  AMOUNT_SLIDE_SPRING,
} from "@/constants/components/amount.const";
import { registerComponent } from "@/utils/register-component.util";

import { Digit } from "./digit";
import { useAmountLine } from "./hooks/use-amount-line";
import type { IAmount } from "./interface";
import { getAmountScale, getAmountWidth } from "./utils/measure.util";

const AmountBase: FC<IAmount> = ({ value, currency }) => {
  const { glyphs, onGone } = useAmountLine(value);

  const targetWidth = getAmountWidth(value);
  const targetScale = getAmountScale(value);
  const width = useSharedValue(targetWidth);
  const scale = useSharedValue(targetScale);

  useEffect(() => {
    width.set(withSpring(targetWidth, AMOUNT_SLIDE_SPRING));
    scale.set(withSpring(targetScale, AMOUNT_SLIDE_SPRING));
  }, [scale, targetScale, targetWidth, width]);

  const lineStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }, { translateX: -width.get() / 2 }],
  }));

  return (
    <View
      style={styles.frame}
      accessible
      accessibilityRole="text"
      accessibilityLabel={`${value} ${currency.name}`}
    >
      <Animated.View style={[styles.line, lineStyle]}>
        {glyphs.map((glyph) => (
          <Digit key={glyph.id} glyph={glyph} onGone={onGone} />
        ))}
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  frame: { height: AMOUNT_HEIGHT, alignSelf: "stretch" },
  line: {
    position: "absolute",
    left: "50%",
    width: "100%",
    height: AMOUNT_HEIGHT,
    transformOrigin: "0% 50%",
  },
});

const Amount = registerComponent("Amount", AmountBase);

export { Amount };
