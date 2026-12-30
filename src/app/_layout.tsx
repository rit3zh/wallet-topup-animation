import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import type { FC } from "react";
import { Appearance, Platform } from "react-native";

import { PALETTE } from "@/constants/palette.const";

if (Platform.OS !== "web") {
  Appearance.setColorScheme("dark");
}

const RootLayout: FC = () => (
  <>
    <StatusBar style="light" />
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: PALETTE.background },
      }}
    />
  </>
);

export default RootLayout;
