import type { ReactNode } from "react";
import type { StyleProp, ViewStyle } from "react-native";

interface IGlass {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  interactive?: boolean;
}

export { type IGlass };
