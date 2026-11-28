import { findCurrency } from "@/lib/currencies";
import { formatMoney } from "@/lib/format";

/** Daily card spend tiers (~500 / 1k / 2k / 4k USD equivalent). */
const USD_TIERS = [500, 1_000, 2_000, 4_000] as const;

export function dailyCardLimitOptions(currency: string) {
  const meta = findCurrency(currency);
  const perUsd = meta?.perUsd ?? 1;
  return USD_TIERS.map((usd) => {
    const amount = Math.round(usd * perUsd);
    return {
      value: String(amount),
      label: formatMoney(amount, currency),
    };
  });
}