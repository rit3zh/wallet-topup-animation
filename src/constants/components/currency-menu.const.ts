import { Platform } from "react-native";

const CURRENCY_MENU_GLASS_IOS_VERSION = 26;
const CURRENCY_MENU_IOS_BUTTON_STYLE =
  parseInt(String(Platform.Version), 10) >= CURRENCY_MENU_GLASS_IOS_VERSION
    ? "glass"
    : "bordered";

export { CURRENCY_MENU_IOS_BUTTON_STYLE };
