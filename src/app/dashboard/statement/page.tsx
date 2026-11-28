"use client";

import { PageFrame } from "@/components/trust/PageFrame";
import { useAccount } from "@/components/use-account";
import { useWalletCurrency } from "@/hooks/useServiceCurrency";
import { formatMoney } from "@/lib/format";
import { pickSimulatedAccount } from "@/lib/accounts";
import { useDesk } from "@/components/desk-provider";

export default function StatementPage() {
  const { user } = useAccount();
  const { desk, loading } = useDesk();
  const walletCode = useWalletCurrency();

  if (!user || loading || !desk) return <div className="app-hold" />;

  const wallet = pickSimulatedAccount(desk.accounts);

  return (
    <PageFrame
      title="Bank Account"
      subtitle="International wallet statement"
      wide
    >
      <div className="trust-card trust-card-elevated p-5">
        <p className="trust-label">Account balance</p>
        <p className="trust-balance mt-1 text-2xl font-semibold text-foreground">
          {wallet
            ? formatMoney(wallet.balance, wallet.currency)
            : formatMoney(0, walletCode ?? "USD")}
        </p>
        <p className="trust-caption mt-2">
          Account name: {user.name}
        </p>
      </div>
    </PageFrame>
  );
}