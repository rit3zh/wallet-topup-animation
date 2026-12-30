import { MenuView } from "@expo/ui/community/menu";
import * as Haptics from "expo-haptics";
import type { FC } from "react";
import { StyleSheet, Text, View } from "react-native";

import { CURRENCIES } from "@/constants/currencies.const";
import { PALETTE } from "@/constants/palette.const";
import { FONT_TEXT } from "@/constants/typography.const";
import { registerComponent } from "@/utils/register-component.util";

import type { ICurrencyMenu } from "./interface";

const CurrencyMenuBase: FC<ICurrencyMenu> = ({ value, onChange }) => (
  <MenuView
    testID="currency"
    colorScheme="dark"
    actions={CURRENCIES.map(({ code, name }) => ({
      id: code,
      title: name,
      state: code === value.code ? "on" : "off",
    }))}
    onPressAction={({ nativeEvent }) => {
      const next = CURRENCIES.find(({ code }) => code === nativeEvent.event);
      if (next && next.code !== value.code) {
        Haptics.selectionAsync();
        onChange(next);
      }
    }}
  >
    <View style={styles.pill}>
      <Text style={styles.text} accessibilityLabel={`Currency, ${value.name}`}>
        {value.code}
      </Text>
    </View>
  </MenuView>
);

const styles = StyleSheet.create({
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    backgroundColor: PALETTE.pill,
  },
  text: {
    color: PALETTE.text,
    fontFamily: FONT_TEXT,
    fontSize: 14,
    fontWeight: "600",
  },
});

const CurrencyMenu = registerComponent("CurrencyMenu", CurrencyMenuBase);

export { CurrencyMenu };
