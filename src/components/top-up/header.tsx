import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { colors, fonts } from "./constants";
import { Glass } from "./glass";

const SIZE = 44;

const goBack = () => {
  if (router.canGoBack()) {
    router.back();
  }
};

export const Header = ({ title }: { title: string }) => (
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
          tintColor={colors.text}
          size={19}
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
    height: SIZE,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  back: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    color: colors.text,
    fontFamily: fonts.text,
    fontSize: 17,
    fontWeight: "600",
  },
  side: { width: SIZE },
});
