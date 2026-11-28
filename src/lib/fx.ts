import { findCurrency, isMoneyCode } from "@/lib/currencies";

/** Demo cross-rate via USD anchor (same model as home-currency PATCH). */
export function convertAmount(amount: number, from: string, to: string) {
  const a = from.trim().toUpperCase();
  const b = to.trim().toUpperCase();
  if (!Number.isFinite(amount) || a === b) return amount;
  if (!isMoneyCode(a) || !isMoneyCode(b)) return amount;
  const fromRow = findCurrency(a);
  const toRow = findCurrency(b);
  if (!fromRow?.perUsd || !toRow?.perUsd) return amount;
  return Math.round(amount * (toRow.perUsd / fromRow.perUsd) * 100) / 100;
}