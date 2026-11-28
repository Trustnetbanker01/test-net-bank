"use client";

import type { ReactNode } from "react";
import { useDeskLedger } from "@/hooks/useDeskLedger";
import { EmptyState } from "@/components/ui/EmptyState";

function DeskMoneySkeleton() {
  return (
    <div className="space-y-4 animate-pulse" aria-busy>
      <div className="h-8 w-56 rounded-[8px] bg-trust-chrome-muted" />
      <div className="h-40 w-full rounded-[8px] bg-trust-chrome-muted" />
    </div>
  );
}

/** Renders children only when `/api/desk` (Firestore) has ledger accounts. */
export function DeskMoneyGate({
  children,
  needsWallet,
}: {
  children: ReactNode;
  needsWallet?: boolean;
}) {
  const ledger = useDeskLedger();

  if (ledger.loading || !ledger.ready) {
    return <DeskMoneySkeleton />;
  }

  if (!ledger.service) {
    return (
      <EmptyState
        title="Account not provisioned"
        description="Your accounts are not ready yet. Contact support or try again shortly."
      />
    );
  }

  if (needsWallet && !ledger.wallet) {
    return (
      <EmptyState
        title="Wallet not provisioned"
        description="Your international wallet is not on your desk yet."
      />
    );
  }

  return <>{children}</>;
}