"use client";

import { FormEvent, useEffect, useState } from "react";
import { PageFrame } from "@/components/trust/PageFrame";
import { AlertBanner } from "@/components/ui/AlertBanner";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Field } from "@/components/ui/Field";
import { ListCard } from "@/components/ui/ListCard";
import { StatusChip } from "@/components/ui/StatusChip";
import { formatDate, formatMoney } from "@/lib/format";
import { useConfirm } from "@/components/ui/ConfirmProvider";
import { DeskMoneyGate } from "@/components/trust/DeskMoneyGate";
import { useServiceCurrency } from "@/hooks/useServiceCurrency";
import { OtpDialog } from "@/components/security/OtpDialog";
import { usePendingOtpGate } from "@/hooks/usePendingOtpGate";
import { useI18n } from "@/i18n/provider";

type Loan = {
  id: string;
  amount: number;
  purpose: string;
  tenure: number;
  status: string;
  createdAt: string;
};

function LoansContent() {
  const { t } = useI18n();
  const loanCurrency = useServiceCurrency();
  const confirm = useConfirm();
  const [loans, setLoans] = useState<Loan[]>([]);
  const [message, setMessage] = useState("");
  const [messageOk, setMessageOk] = useState(false);
  const [loading, setLoading] = useState(false);
  const otpGate = usePendingOtpGate();

  useEffect(() => {
    fetch("/api/loans")
      .then((r) => r.json())
      .then((d) => setLoans(d.loans ?? []));
  }, []);

  async function requestLoan(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");
    const fd = new FormData(e.currentTarget);
    const amount = String(fd.get("amount") ?? "");
    const tenure = String(fd.get("tenure") ?? "");
    const ok = await confirm({
      title: "Confirm loan request",
      descriptionRaw: t("Request {amount} for {months} months? We will review this request.", {
        amount: formatMoney(Number(amount), loanCurrency ?? ""),
        months: tenure,
      }),
      confirmLabel: "Submit request",
    });
    if (!ok) return;

    setLoading(true);
    const res = await fetch("/api/loans", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: fd.get("amount"),
        purpose: fd.get("purpose"),
        tenure: fd.get("tenure"),
      }),
    });
    setLoading(false);
    if (!res.ok) {
      setMessageOk(false);
      setMessage("Could not submit loan request. Check your details and try again.");
      return;
    }
    const data = await res.json();
    if (otpGate.tryOpen(data)) {
      setMessageOk(true);
      setMessage("Request queued. Get the 6-digit OTP from an admin to submit.");
      return;
    }
    setMessageOk(true);
    setMessage("Loan request submitted. We will notify you when it is reviewed.");
    setLoans((prev) => [data.loan, ...prev]);
    e.currentTarget.reset();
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
          {message && (
            <AlertBanner variant={messageOk ? "success" : "error"}>{message}</AlertBanner>
          )}
          <Button type="submit" disabled={loading} aria-busy={loading}>
            {loading ? "Submitting…" : "Submit request"}
          </Button>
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
            <ul className="space-y-3 text-sm">
              {loans.map((loan) => (
                <ListCard key={loan.id}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="trust-money font-semibold text-foreground">
                      {formatMoney(loan.amount, loanCurrency)}
                    </p>
                    <StatusChip status={loan.status} />
                  </div>
                  <p className="mt-2 text-foreground/90">{loan.purpose}</p>
                  <p className="trust-caption mt-1">
                    {loan.tenure} months · {formatDate(loan.createdAt)}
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
        onVerified={async () => {
          otpGate.clear();
          setMessageOk(true);
          setMessage("Loan request submitted. We will notify you when it is reviewed.");
          const refreshed = await fetch("/api/loans").then((r) => r.json());
          setLoans(refreshed.loans ?? []);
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