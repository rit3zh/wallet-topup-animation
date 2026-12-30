import { type FC, useState } from "react";

import { TopUpScreen } from "@/components/top-up";
import {
  TOP_UP_INITIAL_AMOUNT,
  TOP_UP_SAMPLE_BALANCE,
  TOP_UP_SIMULATED_PAYMENT_MS,
} from "@/constants/components/top-up.const";
import { CURRENCY_SAMPLE_USD_RATES } from "@/constants/currencies.const";
import { wait } from "@/utils/wait.util";

const Index: FC = () => {
  const [balance, setBalance] = useState(TOP_UP_SAMPLE_BALANCE);

  return (
    <TopUpScreen
      initialAmount={TOP_UP_INITIAL_AMOUNT}
      balance={balance}
      onTopUp={() => wait(TOP_UP_SIMULATED_PAYMENT_MS)}
      onDone={(amount, { code }) =>
        setBalance(
          (current) => current + amount * CURRENCY_SAMPLE_USD_RATES[code],
        )
      }
    />
  );
};

export default Index;
