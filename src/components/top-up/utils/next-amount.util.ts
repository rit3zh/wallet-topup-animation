import type { TKey } from "@/components/keypad";
import { TOP_UP_MAX_WHOLE_DIGITS } from "@/constants/components/top-up.const";

const getNextAmount = (amount: string, key: TKey, decimals: number) => {
  if (key === "delete") {
    return amount.slice(0, -1) || "0";
  }
  if (key === ".") {
    return decimals === 0 || amount.includes(".") ? amount : `${amount}.`;
  }
  const next = amount === "0" ? key : amount + key;
  const [whole, cents = ""] = next.split(".");
  return whole.length > TOP_UP_MAX_WHOLE_DIGITS || cents.length > decimals
    ? amount
    : next;
};

export { getNextAmount };
