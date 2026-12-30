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
import type { FC } from "react";

import { CURRENCY_MENU_IOS_BUTTON_STYLE } from "@/constants/components/currency-menu.const";
import { CURRENCIES } from "@/constants/currencies.const";
import { PALETTE } from "@/constants/palette.const";
import { registerComponent } from "@/utils/register-component.util";

import type { ICurrencyMenu } from "./interface";

const CurrencyMenuBase: FC<ICurrencyMenu> = ({ value, onChange }) => (
  <Host testID="currency" matchContents alignment="center" colorScheme="dark">
    <Menu
      label={
        <Text
          modifiers={[
            font({ size: 14, weight: "semibold", design: "rounded" }),
            foregroundStyle(PALETTE.text),
          ]}
        >
          {value.code}
        </Text>
      }
      modifiers={[
        buttonStyle(CURRENCY_MENU_IOS_BUTTON_STYLE),
        buttonBorderShape("capsule"),
        controlSize("small"),
        menuOrder("fixed"),
        accessibilityLabel(`Currency, ${value.name}`),
      ]}
    >
      {CURRENCIES.map((currency) => (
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

const CurrencyMenu = registerComponent("CurrencyMenu", CurrencyMenuBase);

export { CurrencyMenu };
