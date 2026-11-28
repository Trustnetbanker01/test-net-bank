"use client";

import Link from "next/link";
import { PageFrame } from "@/components/trust/PageFrame";
import { AtmCard } from "@/components/trust/AtmCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { useAccount } from "@/components/use-account";
import { useDesk } from "@/components/desk-provider";
import { deskHomeView } from "@/lib/desk-view";
import { useState } from "react";
import { useI18n } from "@/i18n/provider";
import { pickServiceAccount } from "@/lib/accounts";

export default function CardsPage() {
  const { t } = useI18n();
  const { desk, loading } = useDesk();
  const { user } = useAccount();
  const [hidden, setHidden] = useState(false);

  if (!user || loading) return <div className="app-hold" />;
  if (!desk) {
    return (
      <PageFrame title="Cards & Wallet" subtitle="Virtual cards linked to your service balance." wide>
        <EmptyState
          title="Account not provisioned"
          description="Your account is not available yet. Try again in a moment."
        />
      </PageFrame>
    );
  }

  const home = deskHomeView(desk);
  const service = pickServiceAccount(desk.accounts);
  if (!home || !service) {
    return (
      <PageFrame title="Cards & Wallet" wide>
        <EmptyState title="Account not provisioned" description="Try again after your desk loads." />
      </PageFrame>
    );
  }

  return (
    <PageFrame
      title="Cards & Wallet"
      subtitle="Virtual debit cards linked to your service balance ({currency})."
      subtitleVars={{ currency: service.currency }}
      wide
    >
      <div className="mx-auto w-full max-w-md space-y-4">
        <AtmCard
          last4={home.cardLast4}
          hasCard={home.hasCard}
          holder={home.cardHolder}
          serviceBalance={home.serviceBalance}
          serviceCurrency={home.serviceCurrency}
          hidden={hidden}
          onToggleHidden={() => setHidden((v) => !v)}
          mask={(v) => (hidden ? "••••••" : v)}
        />
        <p className="trust-caption text-center">
          <Link href="/dashboard/settings" className="font-semibold text-trust-primary">
            {t("Manage cards in Profile & Settings")}
          </Link>
        </p>
      </div>
    </PageFrame>
  );
}