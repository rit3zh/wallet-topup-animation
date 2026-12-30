import { Amount } from "@/components/amount";
import { Balance } from "@/components/balance";
import { ContinueButton } from "@/components/continue-button";
import { CurrencyMenu } from "@/components/currency-menu";
import { Header } from "@/components/header";
import { Keypad } from "@/components/keypad";
import { WalletAvatar } from "@/components/wallet-avatar";
import { PALETTE } from "@/constants/palette.const";
import { FONT_TEXT } from "@/constants/typography.const";
import { registerComponent } from "@/utils/register-component.util";
import type { FC } from "react";
import { StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Canvas, Image } from "react-native-skia";
import { useTopUp } from "./hooks/use-top-up";
import type { ITopUpScreen } from "./interface";

const TopUpScreenBase: FC<ITopUpScreen> = ({
  initialAmount,
  balance,
  onTopUp,
  onDone,
}: ITopUpScreen): React.ReactNode => {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const {
    amount,
    buttonRef,
    changeCurrency,
    currency,
    image,
    lightOpacity,
    measureButton,
    onKey,
    play,
    playing,
    prepare,
    press,
    ready,
    screenRef,
    shouldReleaseButton,
  } = useTopUp({ initialAmount, balance, onTopUp, onDone });
  const lightStyle = useAnimatedStyle(() => ({ opacity: lightOpacity.get() }));

  return (
    <View style={styles.root}>
      <View
        ref={screenRef}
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

        <View ref={buttonRef} collapsable={false} onLayout={measureButton}>
          <ContinueButton
            ready={ready}
            disabled={playing}
            press={press}
            onPressIn={prepare}
            onPress={play}
            shouldRelease={shouldReleaseButton}
          />
        </View>
      </View>

      <Animated.View
        style={[StyleSheet.absoluteFill, lightStyle]}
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
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: PALETTE.background },
  screen: {
    flex: 1,
    paddingHorizontal: 18,
    backgroundColor: PALETTE.background,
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
    backgroundColor: PALETTE.card,
  },
  walletText: { flex: 1, gap: 3 },
  walletName: {
    color: PALETTE.text,
    fontFamily: FONT_TEXT,
    fontSize: 17,
    fontWeight: "600",
  },
  walletsPill: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 17,
    backgroundColor: PALETTE.pill,
  },
  walletsText: {
    color: PALETTE.text,
    fontFamily: FONT_TEXT,
    fontSize: 13,
    fontWeight: "600",
  },
  spacer: { height: 18 },
});

const TopUpScreen = registerComponent("TopUpScreen", TopUpScreenBase);

export { TopUpScreen };
