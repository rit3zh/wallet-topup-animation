import { BALANCE_ROLL_SECONDS } from "@/constants/components/balance.const";
import { CURRENCY_WALLET } from "@/constants/currencies.const";
import { PALETTE } from "@/constants/palette.const";
import { formatMoney } from "@/utils/format-money.util";
import { registerComponent } from "@/utils/register-component.util";
import { Host, Text } from "@expo/ui/swift-ui";
import {
  Animation,
  animation,
  contentTransition,
  font,
  foregroundStyle,
  monospacedDigit,
} from "@expo/ui/swift-ui/modifiers";
import type { FC } from "react";
import React from "react";
import type { IBalance } from "./interface";

const BalanceBase: FC<IBalance> = ({ value }: IBalance): React.ReactNode => (
  <Host
    matchContents={{ vertical: true }}
    alignment="leading"
    colorScheme="dark"
  >
    <Text
      modifiers={[
        font({ size: 14, design: "rounded" }),
        monospacedDigit(),
        foregroundStyle(PALETTE.muted),
        contentTransition("numericText"),
        animation(Animation.smooth({ duration: BALANCE_ROLL_SECONDS }), value),
      ]}
    >
      {`${formatMoney(value, CURRENCY_WALLET)} Available`}
    </Text>
  </Host>
);

const Balance = registerComponent("Balance", BalanceBase);

export { Balance };
