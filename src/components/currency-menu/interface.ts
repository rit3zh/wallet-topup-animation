import type { ICurrency } from "@/constants/interface";

interface ICurrencyMenu {
  value: ICurrency;
  onChange: (currency: ICurrency) => void;
}

export { type ICurrencyMenu };
