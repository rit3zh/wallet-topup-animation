import { Easing } from "react-native-reanimated";

import { PALETTE } from "../palette.const";
import { GLASS_AVAILABLE } from "./glass.const";

const CONTINUE_BUTTON_FILL = {
  duration: 320,
  easing: Easing.out(Easing.cubic),
};
const CONTINUE_BUTTON_HEIGHT = 58;
const CONTINUE_BUTTON_PRESS_IN = { mass: 1, stiffness: 420, damping: 38 };
const CONTINUE_BUTTON_PRESS_OUT = { mass: 1, stiffness: 260, damping: 28 };
const CONTINUE_BUTTON_PRESS_SHRINK = 0.03;
const CONTINUE_BUTTON_UNLIT = GLASS_AVAILABLE
  ? PALETTE.glassTint
  : PALETTE.buttonDisabled;

export {
  CONTINUE_BUTTON_FILL,
  CONTINUE_BUTTON_HEIGHT,
  CONTINUE_BUTTON_PRESS_IN,
  CONTINUE_BUTTON_PRESS_OUT,
  CONTINUE_BUTTON_PRESS_SHRINK,
  CONTINUE_BUTTON_UNLIT,
};
