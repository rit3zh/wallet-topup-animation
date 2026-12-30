import { Platform } from "react-native";

const FONT_SKIA = Platform.select({
  ios: ".AppleSystemUIFontRounded",
  default: "System",
});
const FONT_TEXT = Platform.select({ ios: "ui-rounded", web: "ui-rounded" });

export { FONT_SKIA, FONT_TEXT };
