import { currencySymbol } from "./constants";
import { moneyDigits } from "./currencies";

export function formatMoney(amount: number, currency: string) {
  const sym = currencySymbol(currency);
  const digits = moneyDigits(currency);
  const value = amount.toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
  return `${sym}${value}`;
}

export function formatDate(date: Date | string) {
  return new Date(date).toLocaleString("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function statusLabel(status: string) {
  return status.charAt(0) + status.slice(1).toLowerCase();
}