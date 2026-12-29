import { Host, Menu, Text, Toggle } from "@expo/ui/swift-ui";
import {
  accessibilityLabel,
  buttonBorderShape,
  buttonStyle,
  controlSize,
  font,
  foregroundStyle,
  menuOrder,
} from "@expo/ui/swift-ui/modifiers";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

import { colors } from "./constants";
import { currencies } from "./currencies";
import type { CurrencyMenuProps } from "./currency-menu";

/** The glass button style arrived with iOS 26. */
const pillStyle =
  parseInt(String(Platform.Version), 10) >= 26 ? "glass" : "bordered";

/** The currency of the amount, and the menu to change it: SwiftUI throughout. */
export const CurrencyMenu = ({ value, onChange }: CurrencyMenuProps) => (
  <Host testID="currency" matchContents alignment="center" colorScheme="dark">
    <Menu
      label={
        <Text
          modifiers={[
            font({ size: 14, weight: "semibold", design: "rounded" }),
            foregroundStyle(colors.text),
          ]}
        >
          {value.code}
        </Text>
      }
      modifiers={[
        buttonStyle(pillStyle),
        buttonBorderShape("capsule"),
        controlSize("small"),
        menuOrder("fixed"),
        accessibilityLabel(`Currency, ${value.name}`),
      ]}
    >
      {currencies.map((currency) => (
        <Toggle
          key={currency.code}
          label={currency.name}
          systemImage={currency.icon}
          isOn={currency.code === value.code}
          onIsOnChange={() => {
            if (currency.code !== value.code) {
              Haptics.selectionAsync();
              onChange(currency);
            }
          }}
        />
      ))}
    </Menu>
  </Host>
);
