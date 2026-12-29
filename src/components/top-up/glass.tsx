import {
  GlassView,
  isGlassEffectAPIAvailable,
  isLiquidGlassAvailable,
} from "expo-glass-effect";
import type { ReactNode } from "react";
import { type StyleProp, View, type ViewStyle } from "react-native";

import { colors } from "./constants";

/** Some early versions of iOS 26 have the components, but not the effect. */
export const hasGlass = isLiquidGlassAvailable() && isGlassEffectAPIAvailable();

type Props = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Gives under the finger. */
  interactive?: boolean;
};

/** Liquid glass, or a plain dark surface where there is none. */
export const Glass = ({ children, style, interactive = false }: Props) =>
  hasGlass ? (
    <GlassView
      style={style}
      glassEffectStyle="regular"
      tintColor={colors.glassTint}
      colorScheme="dark"
      isInteractive={interactive}
    >
      {children}
    </GlassView>
  ) : (
    <View style={[{ backgroundColor: colors.pill }, style]}>{children}</View>
  );
