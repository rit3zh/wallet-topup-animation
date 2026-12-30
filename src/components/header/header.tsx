import { SymbolView } from "expo-symbols";
import type { FC } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Glass } from "@/components/ui/glass";
import {
  HEADER_ICON_SIZE,
  HEADER_SIZE,
} from "@/constants/components/header.const";
import { PALETTE } from "@/constants/palette.const";
import { FONT_TEXT } from "@/constants/typography.const";
import { registerComponent } from "@/utils/register-component.util";

import type { IHeader } from "./interface";
import { goBack } from "./utils/go-back.util";

const HeaderBase: FC<IHeader> = ({ title }) => (
  <View style={styles.header}>
    <Pressable
      testID="back"
      accessibilityRole="button"
      accessibilityLabel="Back"
      onPress={goBack}
    >
      <Glass style={styles.back} interactive>
        <SymbolView
          name={{ ios: "chevron.left", android: "arrow_back", web: "arrow_back" }}
          tintColor={PALETTE.text}
          size={HEADER_ICON_SIZE}
          weight="semibold"
        />
      </Glass>
    </Pressable>
    <Text style={styles.title} accessibilityRole="header">
      {title}
    </Text>
    <View style={styles.side} />
  </View>
);

const styles = StyleSheet.create({
  header: {
    height: HEADER_SIZE,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  back: {
    width: HEADER_SIZE,
    height: HEADER_SIZE,
    borderRadius: HEADER_SIZE / 2,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    color: PALETTE.text,
    fontFamily: FONT_TEXT,
    fontSize: 17,
    fontWeight: "600",
  },
  side: { width: HEADER_SIZE },
});

const Header = registerComponent("Header", HeaderBase);

export { Header };
