"use client";

import { CurrencySelect } from "@/components/CurrencySelect";
import { useI18n } from "@/i18n/provider";
import { CURRENCIES, currencyLabel } from "@/lib/currencies";

/** Header picker for display / quote currency (all ISO codes). */
export function DisplayCurrencyToggle({
  density = "default",
}: {
  density?: "default" | "compact";
}) {
  const { t, displayCurrency, setDisplayCurrency } = useI18n();

  return (
    <CurrencySelect
      label={t("Display currency")}
      density={density}
      value={displayCurrency}
      onChange={setDisplayCurrency}
      options={CURRENCIES.map((item) => ({
        code: item.code,
        label: `${item.code} — ${currencyLabel(item.code)}`,
      }))}
    />
  );
}