"use client";

import { useDisplayCurrencyCode } from "@/hooks/useDisplayMoney";
import { useServiceCurrency } from "@/hooks/useServiceCurrency";

/** Quote currency for forms — service ledger from desk, then display preference. */
export function useQuoteCurrency(): string | null {
  const service = useServiceCurrency();
  const display = useDisplayCurrencyCode();
  return service ?? display;
}