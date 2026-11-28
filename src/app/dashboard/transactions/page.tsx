"use client";

import Link from "next/link";
import { PageFrame } from "@/components/trust/PageFrame";
import { EmptyState } from "@/components/ui/EmptyState";
import { ListCard } from "@/components/ui/ListCard";
import { StatusChip } from "@/components/ui/StatusChip";
import { useAccount } from "@/components/use-account";
import { formatDate, formatMoney } from "@/lib/format";

export default function TransactionsPage() {
  const { state, user } = useAccount();
  if (!state || !user) return <div className="app-hold" />;

  const transfers = state.txs.filter((tx) => tx.userId === user.id);

  return (
    <PageFrame title="History" subtitle="Transfers and statements" wide>
      {transfers.length === 0 ? (
        <EmptyState
          illustration="empty-transfers"
          title="No transfers yet"
          description="When you send money, your activity will show up here with receipts."
        />
      ) : (
        <ul className="stagger-list space-y-3">
          {transfers.map((tx) => (
            <ListCard key={tx.id}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <p className="trust-money font-semibold text-foreground">
                  {formatMoney(tx.amount, tx.currency)}
                </p>
                <StatusChip status={tx.status ?? "posted"} />
              </div>
              <p className="mt-2 text-foreground/90">{tx.title}</p>
              <p className="text-trust-muted">{tx.detail}</p>
              <p className="trust-caption mt-2">{formatDate(tx.at)}</p>
              <Link
                href="/dashboard/transactions"
                className="mt-3 inline-flex cursor-pointer items-center text-sm font-semibold text-trust-primary"
              >
                View details →
              </Link>
            </ListCard>
          ))}
        </ul>
      )}
    </PageFrame>
  );
}