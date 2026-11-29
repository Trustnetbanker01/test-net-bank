"use client";

import { FormEvent, useEffect, useState } from "react";
import { PageFrame } from "@/components/trust/PageFrame";
import { OtpPendingBar } from "@/components/trust/OtpPendingBar";
import { DeskMoneyGate } from "@/components/trust/DeskMoneyGate";
import { toast } from "@/components/toast";
import { useAccount } from "@/components/use-account";
import { AlertBanner } from "@/components/ui/AlertBanner";
import { BusyActionButton } from "@/components/ui/BusyActionButton";
import { EmptyState } from "@/components/ui/EmptyState";
import { Field } from "@/components/ui/Field";
import { ListCard } from "@/components/ui/ListCard";
import { StatusChip } from "@/components/ui/StatusChip";
import { formatDate } from "@/lib/format";
import { useFormatLedgerMoney } from "@/hooks/useDisplayMoney";
import { useQuoteCurrency } from "@/hooks/useQuoteCurrency";
import { useConfirm } from "@/components/ui/ConfirmProvider";
import { OtpDialog } from "@/components/security/OtpDialog";
import { usePendingOtpGate } from "@/hooks/usePendingOtpGate";
import { useI18n } from "@/i18n/provider";
import { postAccount } from "@/lib/flow-api";
import { loadLoans, newLoanId, saveLoans, type LoanRequest } from "@/lib/loan-ui";

function LoansContent() {
  const { t } = useI18n();
  const { user } = useAccount();
  const loanCurrency = useQuoteCurrency();
  const formatLedger = useFormatLedgerMoney();
  const confirm = useConfirm();
  const [loans, setLoans] = useState<LoanRequest[]>([]);
  const [message, setMessage] = useState("");
  const [messageOk, setMessageOk] = useState(false);
  const [loading, setLoading] = useState(false);
  const [pin, setPin] = useState("");
  const [pendingLoan, setPendingLoan] = useState<{
    amount: number;
    purpose: string;
    tenure: number;
  } | null>(null);
  const otpGate = usePendingOtpGate();

  useEffect(() => {
    if (!user) return;
    setLoans(loadLoans(user.id));
  }, [user]);

  async function requestLoan(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!user) return;
    setMessage("");
    const fd = new FormData(e.currentTarget);
    const amount = String(fd.get("amount") ?? "");
    const tenure = String(fd.get("tenure") ?? "");
    const purpose = String(fd.get("purpose") ?? "").trim();
    const ok = await confirm({
      title: "Confirm loan request",
      descriptionRaw: t("Request {amount} for {months} months? An admin OTP is required.", {
        amount: formatLedger(Number(amount), loanCurrency ?? "USD"),
        months: tenure,
      }),
      confirmLabel: "Submit request",
    });
    if (!ok) return;
    if (pin !== user.pin) {
      setMessageOk(false);
      setMessage(t("PIN does not match this account."));
      toast(t("PIN does not match this account."));
      return;
    }

    setLoading(true);
    const result = await postAccount<{ status?: string; id?: string; expiresAt?: string }>(
      "loan-applications",
      {
        amount: Number(amount),
        purpose,
        tenure: Number(tenure),
      },
    );
    setLoading(false);
    if (result.error) {
      setMessageOk(false);
      setMessage(t(result.error));
      return;
    }
    if (otpGate.tryOpen(result.body)) {
      setPendingLoan({
        amount: Number(amount),
        purpose,
        tenure: Number(tenure),
      });
      toast(t("For security purposes, get the OTP from an admin."));
      setMessageOk(true);
      setMessage("Request queued. Get the 6-digit OTP from an admin to submit.");
      return;
    }
    const row: LoanRequest = {
      id: newLoanId(),
      amount: Number(amount),
      purpose,
      tenure: Number(tenure),
      status: "REQUESTED",
      createdAt: new Date().toISOString(),
    };
    const next = [row, ...loans];
    setLoans(next);
    saveLoans(user.id, next);
    e.currentTarget.reset();
    setPin("");
    setMessageOk(true);
    setMessage("Loan request submitted. We will notify you when it is reviewed.");
  }

  if (!loanCurrency) return null;

  return (
    <PageFrame title="Loans" subtitle="Request credit and track approvals" wide>
      <div className="space-y-8 lg:grid lg:grid-cols-2 lg:gap-10 lg:space-y-0">
        <form onSubmit={requestLoan} className="space-y-1">
          <h2 className="trust-label mb-3">New request</h2>
          <Field
            label="Amount ({currency})"
            labelVars={{ currency: loanCurrency }}
            name="amount"
            type="number"
            min="1000"
            required
          />
          <Field label="Purpose" name="purpose" required />
          <Field label="Tenure (months)" name="tenure" type="number" min="1" max="60" required />
          <Field
            label="Transfer PIN (4 digits)"
            name="pin"
            type="password"
            inputMode="numeric"
            autoComplete="off"
            maxLength={4}
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
            required
          />
          {message && (
            <AlertBanner variant={messageOk ? "success" : "error"}>{message}</AlertBanner>
          )}
          <OtpPendingBar waiting={otpGate.waiting} onOpenOtp={otpGate.reopen} className="my-2" />
          <BusyActionButton type="submit" busy={loading}>
            Submit request
          </BusyActionButton>
        </form>

        <div>
          <h2 className="trust-label mb-3">Your requests</h2>
          {loans.length === 0 ? (
            <EmptyState
              illustration="empty-loans"
              title="No loan requests yet"
              description="Submit a request to see it here."
            />
          ) : (
            <ul className="space-y-2">
              {loans.map((loan) => (
                <ListCard key={loan.id} className="list-none">
                  <div className="flex items-start justify-between gap-2">
                    <p className="trust-money font-semibold">
                      {formatLedger(loan.amount, loanCurrency ?? "USD")}
                    </p>
                    <StatusChip status={loan.status} />
                  </div>
                  <p className="mt-2 text-foreground/90">{loan.purpose}</p>
                  <p className="trust-caption mt-1">
                    {loan.tenure} {t("months")} · {formatDate(loan.createdAt)}
                  </p>
                </ListCard>
              ))}
            </ul>
          )}
        </div>
      </div>
      <OtpDialog
        open={otpGate.open}
        approvalId={otpGate.otp?.id ?? null}
        expiresAt={otpGate.otp?.expiresAt ?? null}
        onClose={otpGate.close}
        onVerified={() => {
          if (!user || !pendingLoan) return;
          const row: LoanRequest = {
            id: newLoanId(),
            ...pendingLoan,
            status: "REQUESTED",
            createdAt: new Date().toISOString(),
          };
          const next = [row, ...loans];
          setLoans(next);
          saveLoans(user.id, next);
          setPendingLoan(null);
          otpGate.clear();
          setMessageOk(true);
          setMessage("Loan request submitted. We will notify you when it is reviewed.");
        }}
      />
    </PageFrame>
  );
}

export default function LoansPage() {
  return (
    <DeskMoneyGate>
      <LoansContent />
    </DeskMoneyGate>
  );
}