"use client";

import { CurrencySelect } from "@/components/CurrencySelect";
import { useI18n } from "@/i18n/provider";
import { CURRENCIES, currencyLabel } from "@/lib/currencies";
import { useSetDisplayCurrency } from "@/hooks/useSetDisplayCurrency";

/** Header picker — persists to desk as the default currency across the app. */
export function DisplayCurrencyToggle({
  density = "default",
}: {
  density?: "default" | "compact";
}) {
  const { t, displayCurrency } = useI18n();
  const { choose, busy } = useSetDisplayCurrency();

  return (
    <CurrencySelect
      label={t("Display currency")}
      density={density}
      value={displayCurrency}
      onChange={(code) => void choose(code)}
      disabled={busy}
      options={CURRENCIES.map((item) => ({
        code: item.code,
        label: `${item.code} — ${currencyLabel(item.code)}`,
      }))}
    />
  );
}