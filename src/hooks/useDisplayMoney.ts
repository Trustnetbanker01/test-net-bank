"use client";

import { useCallback } from "react";
import { useI18n } from "@/i18n/provider";
import { money, type MoneyCode } from "@/lib/bank";
import { isMoneyCode } from "@/lib/currencies";
import { convertAmount } from "@/lib/fx";
import { formatMoney } from "@/lib/format";

/** Display currency from settings (synced from desk service currency on dashboard). */
export function useDisplayCurrencyCode(): string | null {
  const { displayCurrency } = useI18n();
  return isMoneyCode(displayCurrency) ? displayCurrency.toUpperCase() : null;
}

export function useDisplayAmount(amount: number, ledgerCurrency: string) {
  const display = useDisplayCurrencyCode();
  const ledger = isMoneyCode(ledgerCurrency) ? ledgerCurrency.toUpperCase() : null;

  if (!ledger) {
    return {
      amount,
      currency: display ?? "",
      ledgerCurrency: "",
      isConverted: false,
      ready: false,
    };
  }

  if (!display) {
    return {
      amount,
      currency: ledger,
      ledgerCurrency: ledger,
      isConverted: false,
      ready: true,
    };
  }

  return {
    amount: convertAmount(amount, ledger, display),
    currency: display,
    ledgerCurrency: ledger,
    isConverted: display !== ledger,
    ready: true,
  };
}

/** Formats a ledger amount in the header display currency when set. */
export function useFormatLedgerMoney() {
  const { locale } = useI18n();
  const display = useDisplayCurrencyCode();

  return useCallback(
    (amount: number, ledgerCurrency: string, style: "intl" | "compact" = "intl") => {
      const ledger = isMoneyCode(ledgerCurrency) ? ledgerCurrency.toUpperCase() : "USD";
      const code = (display ?? ledger) as MoneyCode;
      const value = display ? convertAmount(amount, ledger, display) : amount;
      if (style === "compact") return formatMoney(value, code);
      return money(value, code, locale);
    },
    [display, locale],
  );
}