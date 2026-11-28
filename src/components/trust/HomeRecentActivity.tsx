"use client";

import Link from "next/link";
import { useDesk } from "@/components/desk-provider";
import { StatusChip } from "@/components/ui/StatusChip";
import { useI18n } from "@/i18n/provider";
import { formatDate, formatMoney } from "@/lib/format";

export function HomeRecentActivity() {
  const { desk } = useDesk();
  const { t } = useI18n();
  const items = desk?.recentTransfers ?? [];

  return (
    <section className="mt-6">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="trust-section-title">{t("Recent activity")}</h2>
        {items.length > 0 ? (
          <Link href="/dashboard/transactions" className="text-sm font-semibold text-trust-primary">
            {t("See all")}
          </Link>
        ) : null}
      </div>
      {items.length === 0 ? (
        <div className="rounded-[8px] border border-dashed border-[color:var(--trust-border-strong)] bg-trust-chrome-muted/40 px-4 py-6 text-center">
          <p className="text-sm font-semibold text-foreground">{t("No transfers yet")}</p>
          <p className="trust-caption mt-1">{t("Activity from your accounts shows here as it happens.")}</p>
          <Link
            href="/dashboard/send"
            className="mt-3 inline-flex text-sm font-semibold text-trust-primary"
          >
            {t("Send Money")} →
          </Link>
        </div>
      ) : (
      <ul className="space-y-2">
        {items.slice(0, 4).map((tx) => (
          <li
            key={tx.id}
            className="flex flex-wrap items-center justify-between gap-2 rounded-[8px] border border-[color:var(--trust-border)] bg-trust-chrome px-3 py-2.5 text-sm"
          >
            <div className="min-w-0">
              <p className="font-semibold text-foreground">{tx.recipientName}</p>
              <p className="trust-caption">{formatDate(tx.createdAt)}</p>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1">
              <span className="trust-money font-semibold tabular-nums">
                {formatMoney(tx.amount, tx.currency)}
              </span>
              <StatusChip status={tx.status} />
            </div>
          </li>
        ))}
      </ul>
      )}
    </section>
  );
}