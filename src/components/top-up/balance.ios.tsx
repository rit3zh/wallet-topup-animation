import { Host, Text } from "@expo/ui/swift-ui";
import {
  Animation,
  animation,
  contentTransition,
  font,
  foregroundStyle,
  monospacedDigit,
} from "@expo/ui/swift-ui/modifiers";

import { colors } from "./constants";
import { formatMoney, walletCurrency } from "./currencies";

/** The balance of the wallet, whose digits roll to their new value. */
export const Balance = ({ value }: { value: number }) => (
  // Only the height follows the text: a wider balance is not clipped as it rolls.
  <Host matchContents={{ vertical: true }} alignment="leading" colorScheme="dark">
    <Text
      modifiers={[
        font({ size: 14, design: "rounded" }),
        monospacedDigit(),
        foregroundStyle(colors.muted),
        contentTransition("numericText"),
        animation(Animation.smooth({ duration: 0.6 }), value),
      ]}
    >
      {`${formatMoney(value, walletCurrency)} Available`}
    </Text>
  </Host>
);
