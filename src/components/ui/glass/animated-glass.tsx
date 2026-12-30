import { registerComponent } from "@/utils/register-component.util";
import { GlassView } from "expo-glass-effect";
import Animated from "react-native-reanimated";

const AnimatedGlass = registerComponent(
  "AnimatedGlass",
  Animated.createAnimatedComponent(GlassView),
);

export { AnimatedGlass };
