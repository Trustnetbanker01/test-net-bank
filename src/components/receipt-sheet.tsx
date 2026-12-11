"use client";

import { useEffect, useState } from "react";
import { CurrencyFlag } from "@/components/currency-flag";
import { TrustLogoMark } from "@/components/TrustLogoMark";
import { useI18n } from "@/i18n/provider";
import {
  formatOtpCountdown,
  localeTag,
  otpRemainingMs,
  displayTxDetail,
  displayTxTitle,
  type BankTx,
} from "@/lib/bank";
import { useFormatLedgerMoney } from "@/hooks/useDisplayMoney";
import { downloadReceipt, printReceipt } from "@/lib/receipt";

function issuedAt(iso: string, locale: string) {
  return new Intl.DateTimeFormat(localeTag(locale), {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(iso));
}

function ReceiptBars({ id }: { id: string }) {
  return (
    <div className="receipt-barcode" aria-hidden="true">
      {Array.from(id).map((ch, index) => {
        const n = ch.charCodeAt(0);
        return <span key={`${ch}-${index}`} style={{ flex: `${1 + (n % 3)} 1 0` }} />;
      })}
    </div>
  );
}

function PendingOtpTimer({ expiresAt }: { expiresAt: string }) {
  const { t } = useI18n();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const tick = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(tick);
  }, [expiresAt]);
  const remaining = otpRemainingMs(expiresAt, now);
  const expired = remaining <= 0;
  return (
    <p className={`receipt-otp-timer mono ${expired ? "form-error" : ""}`} aria-live="polite">
      {expired
        ? t("This OTP request expired.")
        : t("OTP expires in {time}", { time: formatOtpCountdown(expiresAt, now) })}
    </p>
  );
}

export function ReceiptSheet({
  tx,
  name,
  email,
  locale,
  onClose,
  onContinueOtp,
  otpExpiresAt,
}: {
  tx: BankTx;
  name: string;
  email: string;
  locale: string;
  onClose?: () => void;
  /** Opens the OTP screen for this pending receipt. */
  onContinueOtp?: () => void;
  /** Prefer the live approval expiry when available. */
  otpExpiresAt?: string | null;
}) {
  const { t } = useI18n();
  const formatLedger = useFormatLedgerMoney();
  const amount = formatLedger(tx.amount, tx.currency);
  const pending = tx.status === "pending";
  const expiresAt = otpExpiresAt || tx.otpExpiresAt || null;
  const canContinue = pending && Boolean(onContinueOtp) && Boolean(expiresAt);

  const statusLabel =
    tx.status === "pending" ? t("Pending") : tx.status === "expired" ? t("Expired") : t("Posted");
  const title = t(displayTxTitle(tx.title, tx.direction));
  const detail = tx.detail ? t(displayTxDetail(tx.detail, tx.direction)) : "";

  return (
    <article className="tx-detail receipt-sheet">
      <div className="receipt-watermark" aria-hidden="true">
        <TrustLogoMark className="receipt-watermark__mark" />
      </div>
      <header className="receipt-brand">
        <TrustLogoMark className="receipt-brand__mark" />
        <div>
          <strong>TrustNet Bank</strong>
          <span>{t("Transaction receipt")}</span>
        </div>
        <em className={tx.status === "expired" ? "is-expired" : tx.status === "pending" ? "is-pending" : ""}>
          {statusLabel}
        </em>
      </header>
      <h2 className="receipt-title">{title}</h2>
      {detail ? <p className="receipt-detail">{detail}</p> : null}
      <p className={tx.direction === "in" ? "receipt-amount is-in" : "receipt-amount"}>
        <span>
          {tx.direction === "in" ? "+" : "−"}
          {amount}
        </span>
      </p>
      <dl className="receipt-lines">
        <dt>{t("Type")}</dt>
        <dd>{title}</dd>
        {detail ? (
          <>
            <dt>{t("Description")}</dt>
            <dd>{detail}</dd>
          </>
        ) : null}
        <dt>{t("Reference")}</dt>
        <dd className="mono">{tx.id}</dd>
        {tx.ref && tx.ref !== tx.id ? (
          <>
            <dt>{t("Bank reference")}</dt>
            <dd className="mono">{tx.ref}</dd>
          </>
        ) : null}
        <dt>{t("Value date")}</dt>
        <dd>{issuedAt(tx.at, locale)}</dd>
        <dt>{t("Currency")}</dt>
        <dd className="receipt-currency">
          <CurrencyFlag code={tx.currency} />
          {tx.currency}
        </dd>
        <dt>{t("Direction")}</dt>
        <dd>{tx.direction === "in" ? t("Money in") : t("Money out")}</dd>
        <dt>{t("Account holder")}</dt>
        <dd>{name}</dd>
        <dt>{t("Email")}</dt>
        <dd>{email}</dd>
        <dt>{t("Status")}</dt>
        <dd>{statusLabel}</dd>
        {tx.approvalId ? (
          <>
            <dt>{t("Authorization")}</dt>
            <dd className="mono">{tx.approvalId}</dd>
          </>
        ) : null}
      </dl>
      {pending && expiresAt ? <PendingOtpTimer expiresAt={expiresAt} /> : null}
      {canContinue ? (
        <div className="receipt-otp-action no-print">
          <button type="button" className="btn btn-primary" onClick={onContinueOtp}>
            {t("Continue with OTP")}
          </button>
          <p className="muted">
            {t("Open this security check to enter the OTP an admin created for this transfer.")}
          </p>
        </div>
      ) : null}
      <div className="receipt-rule receipt-rule-dash" aria-hidden="true" />
      <ReceiptBars id={tx.id} />
      <p className="receipt-footer mono">{tx.id}</p>
      <div className="receipt-actions no-print">
        <button type="button" className="btn btn-ghost btn-sm" onClick={printReceipt}>
          {t("Print receipt")}
        </button>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() =>
            downloadReceipt({
              tx,
              name,
              email,
              locale,
              labels: {
                receipt: t("Transaction receipt"),
                title,
                detail,
                reference: t("Reference"),
                date: t("Date"),
                direction: t("Direction"),
                moneyIn: t("Money in"),
                moneyOut: t("Money out"),
                issuedTo: t("Issued to"),
                type: t("Type"),
                description: t("Description"),
                valueDate: t("Value date"),
                currency: t("Currency"),
                holder: t("Account holder"),
                email: t("Email"),
                status: t("Status"),
                posted: t("Posted"),
                pending: t("Pending"),
                expired: t("Expired"),
                bankReference: t("Bank reference"),
                authorization: t("Authorization"),
              },
            })
          }
        >
          {t("Download receipt")}
        </button>
        {onClose ? (
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
            {t("Close")}
          </button>
        ) : null}
      </div>
    </article>
  );
}
