import { Platform } from "react-native";
import { Easing } from "react-native-reanimated";

export const colors = {
  background: "#141414",
  card: "#1A1A1A",
  pill: "#282828",
  /** Darkens the clear glass. */
  glassTint: "rgba(0, 0, 0, 0.25)",
  text: "#FAFAFA",
  muted: "#8A8A8A",
  button: "#FAFAFA",
  onButton: "#141414",
  buttonPressed: "#E2E2E2",
  buttonDisabled: "#262626",
  onButtonDisabled: "#8A8A8A",
} as const;

/** SF Rounded, under the names React Native and Skia know it by. */
export const fonts = {
  text: Platform.select({ ios: "ui-rounded", web: "ui-rounded" }),
  skia: Platform.select({
    ios: ".AppleSystemUIFontRounded",
    default: "System",
  }),
} as const;

/** `colors.background`, as the shader reads it. */
export const backgroundRGB = [0x14 / 255, 0x14 / 255, 0x14 / 255] as const;

/** Every duration of the sequence, in milliseconds. */
export const timing = {
  /** The interface steps back and loses focus. */
  recede: 720,
  /** The least time the light needs to rise before it may launch. */
  minimumProcessing: 1900,
  /** The light turns white. */
  charge: 620,
  /** It crosses the screen. */
  travel: 1050,
  /** What is left at the top, going out. */
  fade: 850,
  /** How long the success message stays before the screen comes back. */
  hold: 900,
  refocus: 720,
} as const;

export const easing = {
  recede: Easing.bezier(0.3, 0, 0.2, 1),
  charge: Easing.bezier(0.45, 0, 0.55, 1),
  /** Gathers, sweeps across, and takes its time to settle at the top. */
  travel: Easing.bezier(0.6, 0, 0.14, 1),
  fade: Easing.bezier(0.4, 0, 0.5, 1),
  refocus: Easing.bezier(0.25, 0, 0.15, 1),
} as const;
