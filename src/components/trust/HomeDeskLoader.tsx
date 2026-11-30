"use client";

import { useDesk } from "@/components/desk-provider";
import { useAccount } from "@/components/use-account";
import { HomeScreen } from "@/components/trust/HomeScreen";
import { deskHomeView } from "@/lib/desk-view";
import { useLivePulse } from "@/components/live/LivePulseProvider";
import { EmptyState } from "@/components/ui/EmptyState";
import { useI18n } from "@/i18n/provider";

function HomeDeskSkeleton() {
  const { t } = useI18n();
  return (
    <div className="trust-skeleton-spectacle space-y-5" aria-busy aria-label={t("Loading your account")}>
      <div className="trust-skeleton-block h-10 w-48 rounded-[8px]" />
      <div className="trust-skeleton-block h-52 w-full rounded-[8px]" />
      <div className="grid grid-cols-2 gap-3">
        <div className="trust-skeleton-block h-24 rounded-[8px]" />
        <div className="trust-skeleton-block h-24 rounded-[8px]" />
      </div>
    </div>
  );
}

/** Home renders only after Firebase desk or `/api/desk` returns real ledger rows. */
export function HomeDeskLoader() {
  const { desk, loading } = useDesk();
  const { user } = useAccount();
  const { pulse } = useLivePulse();
  const isAdmin = user?.role === "admin";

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
      totalUsers={isAdmin ? pulse?.totalUsers : undefined}
      activeUsers={isAdmin ? pulse?.activeUsers : undefined}
      profilePicUrl={desk.user.profilePicUrl}
      deskReady
    />
  );
}