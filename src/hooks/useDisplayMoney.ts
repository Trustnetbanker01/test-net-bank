"use client";

import { useI18n } from "@/i18n/provider";
import { isMoneyCode } from "@/lib/currencies";
import { convertAmount } from "@/lib/fx";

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