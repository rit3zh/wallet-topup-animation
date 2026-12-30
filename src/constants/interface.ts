import type { ToggleProps } from "@expo/ui/swift-ui";

type TCurrencyCode =
  | "USD"
  | "EUR"
  | "GBP"
  | "JPY"
  | "CAD"
  | "AUD"
  | "CHF"
  | "INR";

interface ICurrency {
  code: TCurrencyCode;
  name: string;
  symbol: string;
  decimals: number;
  icon: ToggleProps["systemImage"];
}

export { type ICurrency, type TCurrencyCode };
