"use client";

import { TrendingUp } from "lucide-react";
import { useDisplayCurrencyCode } from "@/hooks/useDisplayMoney";
import { useI18n } from "@/i18n/provider";
import { useFxRates, useLivePulse } from "./LivePulseProvider";

export function LiveInsightPanel() {
  const { t } = useI18n();
  const fx = useFxRates();
  const { pulse } = useLivePulse();
  const quote = useDisplayCurrencyCode();

  if (!pulse || !fx || !quote) {
    return null;
  }

  const pending = pulse.pendingTransfers ?? 0;
  const { usdQuote, eurQuote } = fx;
  const spread = ((usdQuote * 0.0035 * 100) / 100).toFixed(2);

  return (
    <div className="trust-live-insight space-y-3 rounded-[8px] border border-[color:var(--trust-border-strong)] bg-trust-chrome/80 p-4 text-sm">
      <div className="flex items-center justify-between gap-2">
        <p className="trust-label flex items-center gap-1.5 text-trust-primary">
          <TrendingUp className="h-3.5 w-3.5" aria-hidden />
          {t("Live rates")}
        </p>
        <span className="trust-mono text-xs font-semibold tabular-nums text-emerald-600">
          USD/{quote} {usdQuote.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 })}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-3 text-xs">
        <div className="rounded-[8px] bg-trust-surface px-3 py-2">
          <p className="text-trust-muted">{t("EUR/{quote}", { quote })}</p>
          <p className="trust-mono mt-0.5 font-semibold text-foreground tabular-nums">
            {eurQuote.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 })}
          </p>
        </div>
        <div className="rounded-[8px] bg-trust-surface px-3 py-2">
          <p className="text-trust-muted">{t("Indicative spread")}</p>
          <p className="trust-mono mt-0.5 font-semibold text-foreground">{spread}%</p>
        </div>
      </div>
      {pending > 0 ? (
        <p className="trust-caption flex items-center gap-1.5 text-amber-700 dark:text-amber-300">
          <span className="h-1.5 w-1.5 animate-trust-live-pulse rounded-full bg-amber-500" />
          {t("Transfers clearing")}: {pending}
        </p>
      ) : (
        <p className="trust-caption text-trust-muted">
          {t("Balances refresh automatically from your live desk.")}
        </p>
      )}
    </div>
  );
}