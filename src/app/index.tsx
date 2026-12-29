import { useState } from "react";

import type { CurrencyCode } from "@/components/top-up/currencies";
import { TopUpScreen } from "@/components/top-up/top-up-screen";

/** Stands in for the payment: replace it with the real request. */
const topUp = () =>
  new Promise<void>((resolve) => setTimeout(resolve, 2400));

/** US dollars per unit. Sample rates: replace them with live ones. */
const usdRates: Record<CurrencyCode, number> = {
  USD: 1,
  EUR: 1.17,
  GBP: 1.34,
  JPY: 0.0064,
  CAD: 0.73,
  AUD: 0.66,
  CHF: 1.26,
  INR: 0.011,
};

export default function Index() {
  const [balance, setBalance] = useState(478);
  return (
    <TopUpScreen
      initialAmount="100"
      balance={balance}
      onTopUp={topUp}
      onDone={(amount, { code }) =>
        setBalance((current) => current + amount * usdRates[code])
      }
    />
  );
}
