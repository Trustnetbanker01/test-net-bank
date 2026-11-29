"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CurrencySelect } from "@/components/CurrencySelect";
import { AlertBanner } from "@/components/ui/AlertBanner";
import { Button } from "@/components/ui/Button";
import { useAccount } from "@/components/use-account";
import { useDesk } from "@/components/desk-provider";
import { useServiceCurrency } from "@/hooks/useServiceCurrency";
import { useI18n } from "@/i18n/provider";
import { CURRENCIES, currencyLabel, isMoneyCode, type MoneyCode } from "@/lib/currencies";
import { persistDisplayCurrencyToDesk } from "@/lib/persist-display-currency";

function currentHomeCode(
  displayCurrency: string | undefined,
  serviceCurrency: string | null,
): MoneyCode | null {
  if (displayCurrency && isMoneyCode(displayCurrency)) return displayCurrency;
  if (serviceCurrency && isMoneyCode(serviceCurrency)) return serviceCurrency;
  return "USD";
}

export function HomeCurrencySettings() {
  const router = useRouter();
  const { t, setDisplayCurrency } = useI18n();
  const { user } = useAccount();
  const { refresh } = useDesk();
  const serviceCurrency = useServiceCurrency();
  const savedCode = currentHomeCode(user?.displayCurrency, serviceCurrency);
  const [homeCurrency, setHomeCurrency] = useState<MoneyCode>("USD");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (savedCode) setHomeCurrency(savedCode);
  }, [savedCode]);

  async function onSave() {
    if (!user || !savedCode) return;
    if (!isMoneyCode(homeCurrency)) {
      setError(t("Choose a currency."));
      return;
    }
    if (homeCurrency === savedCode) return;

    setMessage("");
    setError("");
    setSaving(true);
    try {
      const result = await persistDisplayCurrencyToDesk(homeCurrency, user.id);
      if (!result.ok) {
        setError(t(result.error));
        return;
      }

      setDisplayCurrency(homeCurrency);
      setMessage(t("Home currency updated."));
      await refresh();
      router.refresh();
    } catch {
      setError(t("Could not update currency."));
    } finally {
      setSaving(false);
    }
  }

  if (!user || !savedCode) {
    return (
      <div className="animate-pulse space-y-3" aria-busy>
        <div className="h-5 w-48 rounded bg-trust-chrome-muted" />
        <div className="h-10 w-full rounded bg-trust-chrome-muted" />
      </div>
    );
  }

  return (
    <div id="home-currency" className="scroll-mt-24">
      <h2 className="trust-section-title">{t("Home account currency")}</h2>
      <p className="trust-caption mt-1">
        {t(
          "Your service balance, bills, loans, and referrals use this currency. Any country — pick from the full ISO currency list.",
        )}
      </p>
      <div className="mt-3">
        <CurrencySelect
          label={t("Currency")}
          value={homeCurrency}
          onChange={(code) => {
            if (isMoneyCode(code)) setHomeCurrency(code);
          }}
          options={CURRENCIES.map((item) => ({
            code: item.code,
            label: `${item.code} — ${currencyLabel(item.code)}`,
          }))}
        />
      </div>
      {message ? <AlertBanner variant="success">{message}</AlertBanner> : null}
      {error ? <AlertBanner variant="error">{error}</AlertBanner> : null}
      <Button
        type="button"
        variant="secondary"
        className="mt-3"
        busy={saving}
        disabled={homeCurrency === savedCode}
        onClick={() => void onSave()}
      >
        {t("Update home currency")}
      </Button>
    </div>
  );
}