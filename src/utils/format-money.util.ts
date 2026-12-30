import type { ICurrency } from "@/constants/interface";

const formatMoney = <T extends number>(value: T, currency: ICurrency) => {
  const [whole, cents] = value.toFixed(currency.decimals).split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+$)/g, ",");
  return `${currency.symbol}${grouped}${cents ? `.${cents}` : ""}`;
};

export { formatMoney };
