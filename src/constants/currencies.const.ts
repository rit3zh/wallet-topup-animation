import type { ICurrency, TCurrencyCode } from "./interface";

const CURRENCIES: ICurrency[] = [
  {
    code: "USD",
    name: "US Dollar",
    symbol: "$",
    decimals: 2,
    icon: "dollarsign",
  },
  { code: "EUR", name: "Euro", symbol: "€", decimals: 2, icon: "eurosign" },
  {
    code: "GBP",
    name: "British Pound",
    symbol: "£",
    decimals: 2,
    icon: "sterlingsign",
  },
  {
    code: "JPY",
    name: "Japanese Yen",
    symbol: "¥",
    decimals: 0,
    icon: "yensign",
  },
  {
    code: "CAD",
    name: "Canadian Dollar",
    symbol: "CA$",
    decimals: 2,
    icon: "dollarsign",
  },
  {
    code: "AUD",
    name: "Australian Dollar",
    symbol: "A$",
    decimals: 2,
    icon: "dollarsign",
  },
  {
    code: "CHF",
    name: "Swiss Franc",
    symbol: "CHF ",
    decimals: 2,
    icon: "francsign",
  },
  {
    code: "INR",
    name: "Indian Rupee",
    symbol: "₹",
    decimals: 2,
    icon: "indianrupeesign",
  },
];
const CURRENCY_SAMPLE_USD_RATES: Record<TCurrencyCode, number> = {
  USD: 1,
  EUR: 1.17,
  GBP: 1.34,
  JPY: 0.0064,
  CAD: 0.73,
  AUD: 0.66,
  CHF: 1.26,
  INR: 0.011,
};
const CURRENCY_WALLET = CURRENCIES[0];

export { CURRENCIES, CURRENCY_SAMPLE_USD_RATES, CURRENCY_WALLET };
