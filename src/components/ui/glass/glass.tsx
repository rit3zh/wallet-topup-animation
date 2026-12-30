import { GLASS_AVAILABLE } from "@/constants/components/glass.const";
import { PALETTE } from "@/constants/palette.const";
import { registerComponent } from "@/utils/register-component.util";
import { GlassView } from "expo-glass-effect";
import type { FC } from "react";
import { StyleSheet, View } from "react-native";
import type { IGlass } from "./interface";

const GlassBase: FC<IGlass> = ({
  children,
  style,
  interactive = false,
}: IGlass) =>
  GLASS_AVAILABLE ? (
    <GlassView
      style={style}
      glassEffectStyle="regular"
      tintColor={PALETTE.glassTint}
      colorScheme="dark"
      isInteractive={interactive}
    >
      {children}
    </GlassView>
  ) : (
    <View style={[styles.pane, style]}>{children}</View>
  );

const styles = StyleSheet.create({
  pane: { backgroundColor: PALETTE.pill },
});

const Glass = registerComponent("Glass", GlassBase);

export { Glass };
