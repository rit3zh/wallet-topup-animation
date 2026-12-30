import { Easing } from "react-native-reanimated";

const KEYPAD_ACTIONS = [{ name: "activate" }];
const KEYPAD_HALO_SIZE = 68;
const KEYPAD_ICON_SIZE = 24;
const KEYPAD_PRESS_IN = { duration: 110, easing: Easing.out(Easing.cubic) };
const KEYPAD_PRESS_OUT = { duration: 380, easing: Easing.out(Easing.cubic) };
const KEYPAD_ROWS = [
  ["1", "2", "3"],
  ["4", "5", "6"],
  ["7", "8", "9"],
  [".", "0", "delete"],
] as const;

export {
  KEYPAD_ACTIONS,
  KEYPAD_HALO_SIZE,
  KEYPAD_ICON_SIZE,
  KEYPAD_PRESS_IN,
  KEYPAD_PRESS_OUT,
  KEYPAD_ROWS,
};
