import { MenuView } from "@expo/ui/community/menu";
import * as Haptics from "expo-haptics";
import { StyleSheet, Text, View } from "react-native";

import { colors, fonts } from "./constants";
import { currencies, type Currency } from "./currencies";

export type CurrencyMenuProps = {
  value: Currency;
  onChange: (currency: Currency) => void;
};

/** Where there is no SwiftUI. See `currency-menu.ios.tsx`. */
export const CurrencyMenu = ({ value, onChange }: CurrencyMenuProps) => (
  <MenuView
    testID="currency"
    colorScheme="dark"
    actions={currencies.map(({ code, name }) => ({
      id: code,
      title: name,
      state: code === value.code ? "on" : "off",
    }))}
    onPressAction={({ nativeEvent }) => {
      const next = currencies.find(({ code }) => code === nativeEvent.event);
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
    backgroundColor: colors.pill,
  },
  text: {
    color: colors.text,
    fontFamily: fonts.text,
    fontSize: 14,
    fontWeight: "600",
  },
});
