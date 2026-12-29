import * as Haptics from "expo-haptics";
import { type ComponentRef, useCallback, useRef, useState } from "react";
import {
  AccessibilityInfo,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Canvas, Image } from "react-native-skia";

import { Amount } from "./amount";
import { Balance } from "./balance";
import { colors, fonts, timing } from "./constants";
import { ContinueButton } from "./continue-button";
import { type Currency, formatMoney, walletCurrency } from "./currencies";
import { CurrencyMenu } from "./currency-menu";
import { Header } from "./header";
import { type Key, Keypad } from "./keypad";
import { type Box, useLightRenderer } from "./use-light-renderer";
import { useTopUpTimeline } from "./use-top-up-timeline";
import { WalletAvatar } from "./wallet-avatar";

type Props = {
  initialAmount: string;
  /** In `walletCurrency`. */
  balance: number;
  /** The light keeps burning until this settles. */
  onTopUp: (amount: number, currency: Currency) => Promise<void>;
  /** Called once the money is there and the screen is back. */
  onDone: (amount: number, currency: Currency) => void;
};

const wait = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

const nextAmount = (amount: string, key: Key, decimals: number) => {
  if (key === "delete") {
    return amount.slice(0, -1) || "0";
  }
  if (key === ".") {
    return decimals === 0 || amount.includes(".") ? amount : `${amount}.`;
  }
  const next = amount === "0" ? key : amount + key;
  const [whole, cents = ""] = next.split(".");
  return whole.length > 5 || cents.length > decimals ? amount : next;
};

export const TopUpScreen = ({
  initialAmount,
  balance,
  onTopUp,
  onDone,
}: Props) => {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [amount, setAmount] = useState(initialAmount);
  const [currency, setCurrency] = useState(walletCurrency);
  const [playing, setPlaying] = useState(false);
  const running = useRef(false);

  const screen = useRef<ComponentRef<typeof View>>(null);
  const buttonView = useRef<ComponentRef<typeof View>>(null);
  const button = useSharedValue<Box>({
    x: width / 2,
    y: height - 60,
    halfWidth: width / 2 - 18,
    halfHeight: 29,
  });
  const press = useSharedValue(0);

  const timeline = useTopUpTimeline();
  const { image, capture, setActive, stop } = useLightRenderer({
    width,
    height,
    source: screen,
    button,
    timeline,
  });

  const value = Number(amount);

  const { decimals } = currency;
  const onKey = useCallback(
    (key: Key) => {
      Haptics.selectionAsync();
      setAmount((current) => nextAmount(current, key, decimals));
    },
    [decimals],
  );

  const changeCurrency = (next: Currency) => {
    setCurrency(next);
    if (next.decimals === 0) {
      setAmount((current) => current.split(".")[0]);
    }
  };

  const measureButton = () => {
    buttonView.current?.measureInWindow((x, y, w, h) =>
      button.set({
        x: x + w / 2,
        y: y + h / 2,
        halfWidth: w / 2,
        halfHeight: h / 2,
      }),
    );
  };

  const play = async () => {
    if (running.current) {
      return;
    }
    running.current = true;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    const detail = `+${formatMoney(value, currency)}`;
    try {
      // Without a GPU there is no light, and the top up still has to happen.
      const lit = await capture(detail).catch(() => false);
      if (lit) {
        setPlaying(true);
        setActive(true);
        timeline.start();
        AccessibilityInfo.announceForAccessibility("Topping up wallet");
      }
      await Promise.all([
        onTopUp(value, currency),
        wait(lit ? timing.minimumProcessing : 0),
      ]);

      if (lit) {
        await timeline.launch(() =>
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy),
        );
        AccessibilityInfo.announceForAccessibility("Wallet topped up");
      }
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      if (lit) {
        await wait(timing.hold);
        press.set(0);
        // The money has moved: a missed snapshot must not read as a failure.
        await capture(detail).catch(() => false);
        await timeline.refocus();
      }
      onDone(value, currency);
    } catch {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      AccessibilityInfo.announceForAccessibility("Top up failed");
      await timeline.refocus();
    } finally {
      stop();
      setPlaying(false);
      press.set(0);
      running.current = false;
    }
  };

  return (
    <View style={styles.root}>
      <View
        ref={screen}
        collapsable={false}
        style={[
          styles.screen,
          { paddingTop: insets.top + 6, paddingBottom: insets.bottom + 8 },
        ]}
      >
        <Header title="Add money" />

        <View style={styles.amount}>
          <Amount value={amount} currency={currency} />
          <CurrencyMenu value={currency} onChange={changeCurrency} />
        </View>

        <View style={styles.wallet}>
          <WalletAvatar size={48} />
          <View style={styles.walletText}>
            <Text style={styles.walletName}>Wallet 02</Text>
            <Balance value={balance} />
          </View>
          <View style={styles.walletsPill}>
            <Text style={styles.walletsText}>Wallets</Text>
          </View>
        </View>

        <Keypad onPress={onKey} />
        <View style={styles.spacer} />

        <View ref={buttonView} collapsable={false} onLayout={measureButton}>
          <ContinueButton
            ready={value > 0}
            disabled={playing}
            press={press}
            onPress={play}
            // A press that starts the light stays down: it steps back from there.
            shouldRelease={() => !running.current}
          />
        </View>
      </View>

      <View
        style={StyleSheet.absoluteFill}
        pointerEvents={playing ? "auto" : "none"}
      >
        <Canvas style={styles.canvas} colorSpace="srgb">
          <Image
            image={image}
            x={0}
            y={0}
            width={width}
            height={height}
            fit="fill"
          />
        </Canvas>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  screen: {
    flex: 1,
    paddingHorizontal: 18,
    backgroundColor: colors.background,
  },
  canvas: { flex: 1 },
  amount: { flex: 1, alignItems: "center", justifyContent: "center", gap: 14 },
  wallet: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 14,
    paddingRight: 16,
    marginBottom: 20,
    borderRadius: 28,
    borderCurve: "continuous",
    backgroundColor: colors.card,
  },
  walletText: { flex: 1, gap: 3 },
  walletName: {
    color: colors.text,
    fontFamily: fonts.text,
    fontSize: 17,
    fontWeight: "600",
  },
  walletsPill: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 17,
    backgroundColor: colors.pill,
  },
  walletsText: {
    color: colors.text,
    fontFamily: fonts.text,
    fontSize: 13,
    fontWeight: "600",
  },
  spacer: { height: 18 },
});
