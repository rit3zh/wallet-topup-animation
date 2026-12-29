import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { matchFont } from "react-native-skia";
import { scheduleOnRN } from "react-native-worklets";

import { colors, fonts } from "./constants";
import type { Currency } from "./currencies";

const FONT_SIZE = 88;
const HEIGHT = 104;
const LETTER_SPACING = -1;
/** How far a digit travels as it comes and goes. */
const DROP = 26;
/** How much smaller a digit is at the far end of that way. */
const SHRINK = 0.4;

// The mass is spelled out: Reanimated's default of 4 makes these bounce.
const slide = { mass: 1, stiffness: 340, damping: 36 };
const fadeIn = { duration: 180, easing: Easing.out(Easing.quad) };
const fadeOut = { duration: 130, easing: Easing.out(Easing.quad) };

const font = matchFont({
  fontFamily: fonts.skia,
  fontSize: FONT_SIZE,
  fontWeight: "600",
});

const widthOf = (text: string) =>
  text
    .split("")
    .reduce((sum, char) => sum + font.getTextWidth(char) + LETTER_SPACING, 0);

/** Long amounts are scaled down, so that their size can move with the digits. */
const scaleOf = (text: string) =>
  text.length <= 4 ? 1 : (text.length <= 6 ? 68 : 52) / FONT_SIZE;

/** Where a digit is, or goes: above its line, on it, or below it. */
type Side = -1 | 0 | 1;

type Glyph = {
  id: number;
  char: string;
  left: number;
  from: Side;
  /** Where it goes once it is no longer part of the amount. */
  to: Side;
};

type Line = { value: string; nextId: number; glyphs: Glyph[] };

const place = (value: string, start: number, id: number, from: Side) =>
  value
    .slice(start)
    .split("")
    .map(
      (char, i): Glyph => ({
        id: id + i,
        char,
        left: widthOf(value.slice(0, start + i)),
        from,
        to: 0,
      }),
    );

/** Keeps the digits both amounts begin with, and swaps the ones after them. */
const advance = (line: Line, value: string): Line => {
  let kept = 0;
  while (kept < value.length && value[kept] === line.value[kept]) {
    kept++;
  }
  // Typing pushes digits up, deleting lets them fall.
  const deleting = value.length < line.value.length || value === "0";
  const added = place(value, kept, line.nextId, deleting ? -1 : 1);
  let index = 0;
  const glyphs = line.glyphs.map((glyph): Glyph => {
    if (glyph.to !== 0 || index++ < kept) {
      return glyph;
    }
    return { ...glyph, to: deleting ? 1 : -1 };
  });
  return {
    value,
    nextId: line.nextId + added.length,
    glyphs: [...glyphs, ...added],
  };
};

const Digit = ({
  glyph,
  onGone,
}: {
  glyph: Glyph;
  onGone: (id: number) => void;
}) => {
  const { id, char, left, from, to } = glyph;
  const y = useSharedValue<number>(from);
  const opacity = useSharedValue(from === 0 ? 1 : 0);

  useEffect(() => {
    y.set(withSpring(to, slide));
    if (to === 0) {
      opacity.set(withTiming(1, fadeIn));
      return;
    }
    opacity.set(
      withTiming(0, fadeOut, (finished) => {
        "worklet";
        if (finished) {
          scheduleOnRN(onGone, id);
        }
      }),
    );
  }, [id, onGone, opacity, to, y]);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.get(),
    transform: [
      { translateY: y.get() * DROP },
      { scale: 1 - Math.abs(y.get()) * SHRINK },
    ],
  }));

  return (
    <Animated.Text
      allowFontScaling={false}
      style={[styles.digit, { left }, style]}
    >
      {char}
    </Animated.Text>
  );
};

/**
 * The typed amount. Each digit has a fixed place on the line and only the line
 * itself moves, so the digits stay together however fast they are typed.
 */
export const Amount = ({
  value,
  currency,
}: {
  value: string;
  currency: Currency;
}) => {
  const [line, setLine] = useState<Line>(() => ({
    value,
    nextId: value.length,
    glyphs: place(value, 0, 0, 0),
  }));
  if (line.value !== value) {
    setLine(advance(line, value));
  }

  const [onGone] = useState(() => (id: number) => {
    setLine((current) => ({
      ...current,
      glyphs: current.glyphs.filter((glyph) => glyph.id !== id),
    }));
  });

  const targetWidth = widthOf(value);
  const targetScale = scaleOf(value);
  const width = useSharedValue(targetWidth);
  const scale = useSharedValue(targetScale);

  useEffect(() => {
    width.set(withSpring(targetWidth, slide));
    scale.set(withSpring(targetScale, slide));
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
        {line.glyphs.map((glyph) => (
          <Digit key={glyph.id} glyph={glyph} onGone={onGone} />
        ))}
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  frame: { height: HEIGHT, alignSelf: "stretch" },
  line: {
    position: "absolute",
    left: "50%",
    width: "100%",
    height: HEIGHT,
    transformOrigin: "0% 50%",
  },
  digit: {
    position: "absolute",
    top: 0,
    color: colors.text,
    fontFamily: fonts.text,
    fontSize: FONT_SIZE,
    lineHeight: HEIGHT,
    fontWeight: "600",
    letterSpacing: LETTER_SPACING,
  },
});
