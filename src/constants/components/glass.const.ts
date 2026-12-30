import {
  isGlassEffectAPIAvailable,
  isLiquidGlassAvailable,
} from "expo-glass-effect";
const GLASS_AVAILABLE = isLiquidGlassAvailable() && isGlassEffectAPIAvailable();

export { GLASS_AVAILABLE };
