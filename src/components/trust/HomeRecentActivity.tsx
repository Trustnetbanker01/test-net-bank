"use client";

import Link from "next/link";
import { useState } from "react";
import { CurrencyFlag } from "@/components/currency-flag";
import { Glyph } from "@/components/glyph";
import { OtpDialog } from "@/components/otp-dialog";
import { ReceiptDialog } from "@/components/receipt-dialog";
import { toast } from "@/components/toast";
import { useAccount } from "@/components/use-account";
import { useI18n } from "@/i18n/provider";
import { displayTxDetail, displayTxTitle, when, type BankTx } from "@/lib/bank";
import { useFormatLedgerMoney } from "@/hooks/useDisplayMoney";

export function HomeRecentActivity() {
  const { state, user } = useAccount();
  const { t, locale } = useI18n();
  const formatLedger = useFormatLedgerMoney();
  const [receipt, setReceipt] = useState<BankTx | null>(null);
  const [otp, setOtp] = useState<{ id: string; expiresAt: string } | null>(null);
  const [otpOpen, setOtpOpen] = useState(false);

  const txs =
    state && user
      ? state.txs.filter((tx) => tx.userId === user.id).slice(0, 4)
      : [];

  return (
    <section className="mt-6">
      <ActivityHeader txsLength={txs.length} t={t} />
      {txs.length === 0 ? (
        <div className="rounded-[8px] border border-dashed border-[color:var(--trust-border-strong)] bg-trust-chrome-muted/40 px-4 py-6 text-center">
          <p className="text-sm font-semibold text-foreground">{t("No transfers yet")}</p>
          <p className="trust-caption mt-1">
            {t("Activity from your accounts shows here as it happens.")}
          </p>
          <Link
            href="/dashboard/send"
            className="mt-3 inline-flex text-sm font-semibold text-trust-primary"
          >
            {t("Send Money")} →
          </Link>
        </div>
      ) : (
        <ul className="tx-list">
          {txs.map((tx) => (
            <li key={tx.id}>
              <button type="button" className="tx-button" onClick={() => setReceipt(tx)}>
                <span className="tx-main">
                  <span className={tx.direction === "in" ? "tx-mark" : "tx-mark is-out"}>
                    <Glyph name={tx.direction === "in" ? "in" : "out"} />
                  </span>
                  <div>
                    <strong>
                      {t(displayTxTitle(tx.title, tx.direction))}
                      {tx.status === "pending" ? (
                        <span className="tx-pending-tag">{t("Pending")}</span>
                      ) : null}
                    </strong>
                    <span className="muted">
                      {tx.detail ? `${t(displayTxDetail(tx.detail, tx.direction))} · ` : ""}
                      {when(tx.at, locale)}
                    </span>
                  </div>
                </span>
                <span className={tx.direction === "in" ? "mono tx-in" : "mono"}>
                  <CurrencyFlag code={tx.currency} />
                  {tx.direction === "in" ? "+" : "−"}
                  {formatLedger(tx.amount, tx.currency)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <ReceiptDialog
        tx={receipt}
        name={user?.name ?? ""}
        email={user?.email ?? ""}
        onClose={() => setReceipt(null)}
        otpExpiresAt={
          receipt && state
            ? state.approvals.find((item) => item.id === receipt.approvalId)?.otpExpiresAt ??
              receipt.otpExpiresAt ??
              null
            : null
        }
        onContinueOtp={
          receipt?.status === "pending" && receipt.approvalId && state
            ? () => {
                const row = state.approvals.find(
                  (item) => item.id === receipt.approvalId && item.status === "pending",
                );
                const expiresAt = row?.otpExpiresAt ?? receipt.otpExpiresAt;
                if (!row || !expiresAt) {
                  toast(t("That OTP request is no longer waiting."));
                  return;
                }
                setReceipt(null);
                setOtp({ id: row.id, expiresAt });
                setOtpOpen(true);
              }
            : undefined
        }
      />
      <OtpDialog
        open={otpOpen && otp !== null}
        approvalId={otp?.id ?? null}
        expiresAt={otp?.expiresAt ?? null}
        title={t("Get OTP from admin")}
        body={t(
          "For security purposes, get the 6-digit OTP from an admin. This security check expires in 24 hours.",
        )}
        onClose={() => setOtpOpen(false)}
        onVerified={() => {
          setOtpOpen(false);
          setOtp(null);
          toast(t("OTP accepted."));
        }}
      />
    </section>
  );
}

function ActivityHeader({ txsLength, t }: { txsLength: number; t: (key: string) => string }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-2">
      <h2 className="trust-section-title">{t("Recent activity")}</h2>
      {txsLength > 0 ? (
        <Link href="/dashboard/transactions" className="text-sm font-semibold text-trust-primary">
          {t("See all")}
        </Link>
      ) : null}
    </div>
  );
}