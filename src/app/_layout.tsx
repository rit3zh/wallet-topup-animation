import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Appearance, Platform } from "react-native";

import { colors } from "@/components/top-up/constants";

// The interface is always dark, and the system's menus have to match it.
if (Platform.OS !== "web") {
  Appearance.setColorScheme("dark");
}

export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      />
    </>
  );
}
