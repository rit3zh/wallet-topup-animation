import { Easing } from "react-native-reanimated";

const AMOUNT_DIGIT_DROP = 26;
const AMOUNT_DIGIT_FADE_IN = {
  duration: 180,
  easing: Easing.out(Easing.quad),
};
const AMOUNT_DIGIT_FADE_OUT = {
  duration: 130,
  easing: Easing.out(Easing.quad),
};
const AMOUNT_DIGIT_SHRINK = 0.4;
const AMOUNT_FONT_SIZE = 88;
const AMOUNT_FONT_SIZE_MEDIUM = 68;
const AMOUNT_FONT_SIZE_SMALL = 52;
const AMOUNT_HEIGHT = 104;
const AMOUNT_LETTER_SPACING = -1;
const AMOUNT_SLIDE_SPRING = { mass: 1, stiffness: 340, damping: 36 };

export {
  AMOUNT_DIGIT_DROP,
  AMOUNT_DIGIT_FADE_IN,
  AMOUNT_DIGIT_FADE_OUT,
  AMOUNT_DIGIT_SHRINK,
  AMOUNT_FONT_SIZE,
  AMOUNT_FONT_SIZE_MEDIUM,
  AMOUNT_FONT_SIZE_SMALL,
  AMOUNT_HEIGHT,
  AMOUNT_LETTER_SPACING,
  AMOUNT_SLIDE_SPRING,
};
