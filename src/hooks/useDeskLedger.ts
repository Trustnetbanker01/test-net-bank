"use client";

import { useDesk } from "@/components/desk-provider";
import { pickServiceAccount, pickSimulatedAccount } from "@/lib/accounts";

/** Ledger rows from the live desk — no currency/balance placeholders. */
export function useDeskLedger() {
  const { desk, loading, refresh } = useDesk();

  if (loading || !desk) {
    return { ready: false as const, loading, refresh };
  }

  const service = pickServiceAccount(desk.accounts);
  const wallet = pickSimulatedAccount(desk.accounts);

  return {
    ready: true as const,
    loading: false,
    desk,
    service,
    wallet,
    user: desk.user,
    refresh,
  };
}

export function useServiceCurrency(): string | null {
  const ledger = useDeskLedger();
  if (!ledger.ready || !ledger.service) return null;
  return ledger.service.currency;
}

export function useWalletCurrency(): string | null {
  const ledger = useDeskLedger();
  if (!ledger.ready || !ledger.wallet) return null;
  return ledger.wallet.currency;
}