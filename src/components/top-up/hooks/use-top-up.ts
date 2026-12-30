import type { TKey } from "@/components/keypad";
import { BALANCE_COUNT_MS } from "@/constants/components/balance.const";
import {
  STATUS_DONE,
  STATUS_FAILED,
  STATUS_PENDING,
  TIMELINE_HOLD_MS,
  TIMELINE_MIN_PROCESSING_MS,
  TIMELINE_RECEDE_MS,
  TOP_UP_BUTTON_SETTLE_MS,
  TOP_UP_LIGHT_FADE_IN,
  TOP_UP_SNAPSHOT_IDLE_MS,
} from "@/constants/components/top-up.const";
import { CURRENCY_WALLET } from "@/constants/currencies.const";
import type { ICurrency } from "@/constants/interface";
import { formatMoney } from "@/utils/format-money.util";
import { wait } from "@/utils/wait.util";
import * as Haptics from "expo-haptics";
import {
  type ComponentRef,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  AccessibilityInfo,
  useWindowDimensions,
  type View,
} from "react-native";
import { useSharedValue, withTiming } from "react-native-reanimated";
import type { IButtonBox, ITopUpScreen } from "../interface";
import { getNextAmount } from "../utils/next-amount.util";
import { useLightRenderer } from "./use-light-renderer";
import { useTopUpTimeline } from "./use-top-up-timeline";

const useTopUp = ({
  initialAmount,
  balance,
  onTopUp,
  onDone,
}: ITopUpScreen) => {
  const { width, height } = useWindowDimensions();
  const [amount, setAmount] = useState<string>(initialAmount);
  const [currency, setCurrency] = useState(CURRENCY_WALLET);
  const [playing, setPlaying] = useState(false);
  const runningRef = useRef(false);
  const snapshotRef = useRef<Promise<boolean> | null>(null);
  const balanceSettledAtRef = useRef(0);

  const screenRef = useRef<ComponentRef<typeof View>>(null);
  const buttonRef = useRef<ComponentRef<typeof View>>(null);
  const button = useSharedValue<IButtonBox>({
    x: width / 2,
    y: height - 60,
    halfWidth: width / 2 - 18,
    halfHeight: 29,
  });
  const press = useSharedValue(0);
  const lightOpacity = useSharedValue(0);

  const timeline = useTopUpTimeline();
  const { image, capture, setActive, stop } = useLightRenderer({
    width,
    height,
    source: screenRef,
    button,
    press,
    timeline,
  });

  const value = Number(amount);
  const ready = value > 0;
  const detail = `+${formatMoney(value, currency)}`;

  const prepare = useCallback(() => {
    snapshotRef.current ??= capture(detail).catch(() => false);
    return snapshotRef.current;
  }, [capture, detail]);

  useEffect(() => {
    balanceSettledAtRef.current = performance.now() + BALANCE_COUNT_MS;
  }, [balance]);

  useEffect(() => {
    if (playing) {
      return;
    }
    snapshotRef.current = null;
    if (!ready) {
      return;
    }
    const settling = balanceSettledAtRef.current - performance.now();
    const timer = setTimeout(
      prepare,
      Math.max(settling, 0) + TOP_UP_SNAPSHOT_IDLE_MS,
    );
    return () => clearTimeout(timer);
  }, [balance, playing, prepare, ready]);

  const { decimals } = currency;
  const onKey = useCallback(
    (key: TKey) => {
      setAmount((current) => getNextAmount(current, key, decimals));
      Haptics.selectionAsync();
    },
    [decimals],
  );

  const changeCurrency = useCallback((next: ICurrency) => {
    setCurrency(next);
    if (next.decimals === 0) {
      setAmount((current) => current.split(".")[0]);
    }
  }, []);

  const measureButton = useCallback(() => {
    buttonRef.current?.measureInWindow((x, y, w, h) =>
      button.set({
        x: x + w / 2,
        y: y + h / 2,
        halfWidth: w / 2,
        halfHeight: h / 2,
      }),
    );
  }, [button]);

  const shouldReleaseButton = useCallback(() => !runningRef.current, []);

  const releaseButtonBehindLight = async () => {
    await wait(TIMELINE_RECEDE_MS);
    press.set(0);
    await wait(TOP_UP_BUTTON_SETTLE_MS);
  };

  const play = async () => {
    if (runningRef.current) {
      return;
    }
    runningRef.current = true;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    let released = Promise.resolve();
    try {
      const lit = await prepare();
      if (lit) {
        lightOpacity.set(withTiming(1, TOP_UP_LIGHT_FADE_IN));
        released = releaseButtonBehindLight();
        timeline.start();
        setActive(true);
        setPlaying(true);
        AccessibilityInfo.announceForAccessibility(STATUS_PENDING);
      }
      await Promise.all([
        onTopUp(value, currency),
        wait(lit ? TIMELINE_MIN_PROCESSING_MS : 0),
      ]);

      if (lit) {
        await timeline.launch(() =>
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy),
        );
        AccessibilityInfo.announceForAccessibility(STATUS_DONE);
      }
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      if (lit) {
        await Promise.all([wait(TIMELINE_HOLD_MS), released]);
        await capture(detail).catch(() => false);
        await timeline.refocus();
      }
      onDone(value, currency);
    } catch {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      AccessibilityInfo.announceForAccessibility(STATUS_FAILED);
      await released;
      await capture(detail).catch(() => false);
      await timeline.refocus();
    } finally {
      lightOpacity.set(0);
      stop();
      snapshotRef.current = null;
      setPlaying(false);
      press.set(0);
      runningRef.current = false;
    }
  };

  return {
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
  };
};

export { useTopUp };
