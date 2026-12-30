import { CURRENCY_WALLET } from "@/constants/currencies.const";
import { PALETTE } from "@/constants/palette.const";
import { FONT_TEXT } from "@/constants/typography.const";
import { formatMoney } from "@/utils/format-money.util";
import { registerComponent } from "@/utils/register-component.util";
import type { FC } from "react";
import { StyleSheet, Text } from "react-native";
import { useCountUp } from "./hooks/use-count-up";
import type { IBalance } from "./interface";

const BalanceBase: FC<IBalance> = ({ value }) => {
  const shown = useCountUp<number>(value);

  return (
    <Text style={styles.balance}>
      {formatMoney(shown, CURRENCY_WALLET)} Available
    </Text>
  );
};

const styles = StyleSheet.create({
  balance: {
    color: PALETTE.muted,
    fontFamily: FONT_TEXT,
    fontSize: 14,
    fontVariant: ["tabular-nums"],
  },
});

const Balance = registerComponent("Balance", BalanceBase);

export { Balance };
