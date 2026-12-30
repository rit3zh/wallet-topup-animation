import type { SharedValue } from "react-native-reanimated";

interface IContinueButton {
  ready: boolean;
  disabled: boolean;
  press: SharedValue<number>;
  onPressIn: () => void;
  onPress: () => void;
  shouldRelease: () => boolean;
}

export { type IContinueButton };
