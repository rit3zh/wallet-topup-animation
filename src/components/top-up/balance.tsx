import { useEffect, useRef, useState } from "react";
import { StyleSheet, Text } from "react-native";

import { colors, fonts } from "./constants";
import { formatMoney, walletCurrency } from "./currencies";

const DURATION = 900;

/** The balance of the wallet, which counts to its new value. */
export const Balance = ({ value }: { value: number }) => {
  const [shown, setShown] = useState(value);
  const latest = useRef(value);

  useEffect(() => {
    const from = latest.current;
    if (from === value) {
      return;
    }
    let frame = 0;
    let start: number | null = null;
    const tick = (now: number) => {
      start ??= now;
      const progress = Math.min(1, (now - start) / DURATION);
      const next = from + (value - from) * (1 - Math.pow(1 - progress, 4));
      latest.current = progress === 1 ? value : next;
      setShown(latest.current);
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return (
    <Text style={styles.balance}>
      {formatMoney(shown, walletCurrency)} Available
    </Text>
  );
};

const styles = StyleSheet.create({
  balance: {
    color: colors.muted,
    fontFamily: fonts.text,
    fontSize: 14,
    fontVariant: ["tabular-nums"],
  },
});
