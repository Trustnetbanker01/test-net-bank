"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CurrencySelect } from "@/components/CurrencySelect";
import { AlertBanner } from "@/components/ui/AlertBanner";
import { Button } from "@/components/ui/Button";
import { useDesk } from "@/components/desk-provider";
import { useServiceCurrency } from "@/hooks/useServiceCurrency";
import { useI18n } from "@/i18n/provider";
import { CURRENCIES, currencyLabel, isMoneyCode } from "@/lib/currencies";

export function HomeCurrencySettings() {
  const router = useRouter();
  const { t, setDisplayCurrency } = useI18n();
  const { refresh } = useDesk();
  const serviceCurrency = useServiceCurrency();
  const [homeCurrency, setHomeCurrency] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (serviceCurrency && isMoneyCode(serviceCurrency)) {
      setHomeCurrency(serviceCurrency);
    }
  }, [serviceCurrency]);

  async function onSave() {
    if (!serviceCurrency) return;
    setMessage("");
    setError("");
    setSaving(true);
    try {
      const res = await fetch("/api/accounts/currency", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currency: homeCurrency }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not update currency.");
        return;
      }
      setDisplayCurrency(homeCurrency);
      setMessage(t("Home currency updated."));
      await refresh();
      router.refresh();
    } catch {
      setError("Could not update currency.");
    } finally {
      setSaving(false);
    }
  }

  if (!serviceCurrency || !homeCurrency) {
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
          onChange={setHomeCurrency}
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
        disabled={saving || homeCurrency === serviceCurrency}
        aria-busy={saving}
        onClick={() => void onSave()}
      >
        {saving ? "Saving…" : t("Update home currency")}
      </Button>
    </div>
  );
}