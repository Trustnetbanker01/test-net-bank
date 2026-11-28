"use client";

import { useDesk } from "@/components/desk-provider";
import { HomeScreen } from "@/components/trust/HomeScreen";
import { deskHomeView } from "@/lib/desk-view";
import { useLivePulse } from "@/components/live/LivePulseProvider";
import { EmptyState } from "@/components/ui/EmptyState";

function HomeDeskSkeleton() {
  return (
    <div className="space-y-5 animate-pulse" aria-busy aria-label="Loading your account">
      <div className="h-10 w-48 rounded-[8px] bg-trust-chrome-muted" />
      <div className="h-52 w-full rounded-[8px] bg-trust-chrome-muted" />
      <div className="grid grid-cols-2 gap-3">
        <div className="h-24 rounded-[8px] bg-trust-chrome-muted" />
        <div className="h-24 rounded-[8px] bg-trust-chrome-muted" />
      </div>
    </div>
  );
}

/** Home renders only after Firebase desk or `/api/desk` returns real ledger rows. */
export function HomeDeskLoader() {
  const { desk, loading } = useDesk();
  const { pulse } = useLivePulse();

  if (loading || !desk) {
    return <HomeDeskSkeleton />;
  }

  const base = deskHomeView(desk);
  if (!base) {
    return (
      <EmptyState
        title="Account not provisioned"
        description="Your service account is not on your desk yet. Contact support if this persists."
      />
    );
  }

  return (
    <HomeScreen
      firstName={base.firstName}
      serviceBalance={base.serviceBalance}
      serviceCurrency={base.serviceCurrency}
      accountBalance={base.accountBalance}
      walletCurrency={base.walletCurrency}
      cardLast4={base.cardLast4}
      hasCard={base.hasCard}
      cardHolder={base.cardHolder}
      simulatedAccountId={base.simulatedAccountId}
      totalUsers={pulse?.totalUsers}
      activeUsers={pulse?.activeUsers}
      profilePicUrl={desk.user.profilePicUrl}
      deskReady
    />
  );
}