import { findCurrency, isMoneyCode } from "@/lib/currencies";

/** True when a translated string embeds an ISO currency code other than the one we asked for. */
export function translationHasStaleCurrency(text: string, currency: string) {
  const expected = currency.toUpperCase();
  const isoCodes = text.match(/\b[A-Z]{3}\b/g);
  if (isoCodes?.some((code) => isMoneyCode(code) && code !== expected)) {
    return true;
  }
  const expectedRow = findCurrency(expected);
  const expectedSymbol = expectedRow?.symbol;
  if (!expectedSymbol) return false;
  for (const row of [findCurrency("NGN"), findCurrency("USD"), findCurrency("EUR"), findCurrency("GBP")]) {
    if (!row || row.code === expected) continue;
    if (text.includes(row.symbol) && row.symbol !== expectedSymbol) {
      return true;
    }
  }
  return false;
}