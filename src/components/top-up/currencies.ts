import type { ToggleProps } from "@expo/ui/swift-ui";

export type CurrencyCode =
  | "USD"
  | "EUR"
  | "GBP"
  | "JPY"
  | "CAD"
  | "AUD"
  | "CHF"
  | "INR";

export type Currency = {
  code: CurrencyCode;
  name: string;
  /** Goes in front of the amount. */
  symbol: string;
  /** How many digits follow the decimal point. */
  decimals: number;
  /** SF Symbol, shown in the menu on iOS. */
  icon: ToggleProps["systemImage"];
};

/** In the order the menu lists them. */
export const currencies: readonly Currency[] = [
  { code: "USD", name: "US Dollar", symbol: "$", decimals: 2, icon: "dollarsign" },
  { code: "EUR", name: "Euro", symbol: "€", decimals: 2, icon: "eurosign" },
  { code: "GBP", name: "British Pound", symbol: "£", decimals: 2, icon: "sterlingsign" },
  { code: "JPY", name: "Japanese Yen", symbol: "¥", decimals: 0, icon: "yensign" },
  { code: "CAD", name: "Canadian Dollar", symbol: "CA$", decimals: 2, icon: "dollarsign" },
  { code: "AUD", name: "Australian Dollar", symbol: "A$", decimals: 2, icon: "dollarsign" },
  { code: "CHF", name: "Swiss Franc", symbol: "CHF ", decimals: 2, icon: "francsign" },
  { code: "INR", name: "Indian Rupee", symbol: "₹", decimals: 2, icon: "indianrupeesign" },
];

/** What wallets are held in. */
export const walletCurrency = currencies[0];

export const formatMoney = (value: number, currency: Currency) => {
  const [whole, cents] = value.toFixed(currency.decimals).split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+$)/g, ",");
  return `${currency.symbol}${grouped}${cents ? `.${cents}` : ""}`;
};
