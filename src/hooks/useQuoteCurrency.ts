"use client";

import { useDisplayCurrencyCode } from "@/hooks/useDisplayMoney";
import { useServiceCurrency } from "@/hooks/useServiceCurrency";

/** Default currency for forms and labels — header display currency, then service ledger. */
export function useQuoteCurrency(): string | null {
  const display = useDisplayCurrencyCode();
  const service = useServiceCurrency();
  return display ?? service;
}