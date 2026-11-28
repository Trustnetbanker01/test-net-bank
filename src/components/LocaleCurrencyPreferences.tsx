"use client";

import { CurrencySelect } from "@/components/CurrencySelect";
import { HomeCurrencySettings } from "@/components/HomeCurrencySettings";
import { LanguageSelect } from "@/components/LanguageSelect";
import { CURRENCIES, currencyLabel } from "@/lib/currencies";
import { useI18n } from "@/i18n/provider";

export function LocaleCurrencyPreferences({ embedded }: { embedded?: boolean }) {
  const { t, displayCurrency, setDisplayCurrency } = useI18n();

  const body = (
    <>
      <LanguageSelect variant="list" />
      <HomeCurrencySettings />
      <div>
        <h2 className="trust-section-title">{t("Display currency")}</h2>
        <p className="trust-caption mt-1">
          {t("Balances and amounts can show in this currency where supported.")}
        </p>
        <div className="mt-3">
          <CurrencySelect
            label={t("Currency")}
            value={displayCurrency}
            onChange={setDisplayCurrency}
            options={CURRENCIES.map((item) => ({
              code: item.code,
              label: `${item.code} — ${currencyLabel(item.code)}`,
            }))}
          />
        </div>
      </div>
    </>
  );

  if (embedded) {
    return <div className="trust-settings-preferences min-w-0 max-w-full space-y-6">{body}</div>;
  }

  return (
    <div className="trust-card trust-card-elevated space-y-6 p-4 sm:p-5">
      {body}
    </div>
  );
}