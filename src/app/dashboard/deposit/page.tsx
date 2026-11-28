"use client";

import { FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { TrustIllustration } from "@/components/illustrations/TrustIllustration";
import { PageFrame } from "@/components/trust/PageFrame";
import { DeskMoneyGate } from "@/components/trust/DeskMoneyGate";
import { useDesk } from "@/components/desk-provider";
import { AlertBanner } from "@/components/ui/AlertBanner";
import { Button } from "@/components/ui/Button";
import { Field, SelectField } from "@/components/ui/Field";
import { useConfirm } from "@/components/ui/ConfirmProvider";
import { useServiceCurrency, useWalletCurrency } from "@/hooks/useServiceCurrency";
import { useI18n } from "@/i18n/provider";
import { currencyLabel } from "@/lib/currencies";
import { OtpDialog } from "@/components/security/OtpDialog";
import { usePendingOtpGate } from "@/hooks/usePendingOtpGate";
import { addFundsSchema, recordFromFormData, validateForm } from "@/lib/validation";

function AddFundsForm() {
  const router = useRouter();
  const { t } = useI18n();
  const { refresh } = useDesk();
  const homeCurrency = useServiceCurrency();
  const walletCurrency = useWalletCurrency();
  const confirm = useConfirm();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [fundTarget, setFundTarget] = useState<"SERVICE" | "SIMULATED">("SERVICE");
  const otpGate = usePendingOtpGate();

  const targets = useMemo(() => {
    const items: { value: string; label: string }[] = [];
    if (homeCurrency) {
      items.push({
        value: "SERVICE",
        label: t("Service balance ({currency})", { currency: homeCurrency }),
      });
    }
    if (walletCurrency) {
      items.push({
        value: "SIMULATED",
        label: t("International wallet ({currency})", { currency: walletCurrency }),
      });
    }
    return items;
  }, [homeCurrency, walletCurrency, t]);

  const amountCurrency =
    fundTarget === "SIMULATED" ? walletCurrency : homeCurrency;

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");
    setError("");
    const fd = new FormData(e.currentTarget);
    const check = validateForm(addFundsSchema, recordFromFormData(fd));
    if (!check.ok) {
      setError(check.error);
      return;
    }
    const target = String(fd.get("target") ?? "SERVICE");
    const amount = String(fd.get("amount") ?? "");
    const targetLabel = targets.find((item) => item.value === target)?.label ?? target;
    const ok = await confirm({
      title: "Confirm add funds",
      descriptionRaw: t("Add {amount} to {target}?", { amount, target: targetLabel }),
      confirmLabel: "Add Funds",
    });
    if (!ok) return;

    setLoading(true);
    const res = await fetch("/api/add-funds", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        target: fd.get("target"),
        amount: fd.get("amount"),
        method: fd.get("method"),
      }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error ?? "Could not add funds");
      return;
    }
    if (otpGate.tryOpen(data)) {
      setMessage("Request submitted. Get the 6-digit OTP from an admin, then enter it here.");
      return;
    }
    setMessage("Funds added successfully. Balances will update on your home screen.");
    e.currentTarget.reset();
    await refresh();
    router.refresh();
  }

  if (!homeCurrency || !amountCurrency) {
    return null;
  }

  return (
    <PageFrame
      title="Add Funds"
      subtitle="Top up your {home} service account or your {wallet} international wallet."
      subtitleVars={{
        home: `${homeCurrency} (${currencyLabel(homeCurrency)})`,
        wallet: walletCurrency ?? homeCurrency,
      }}
      wide
      columns
    >
      <div
        className="trust-page-columns-aside flex min-w-0 flex-col items-center justify-center border-b border-[color:var(--trust-border)] pb-5 md:sticky md:top-2 md:max-h-[min(100dvh-7rem,36rem)] md:self-start md:border-b-0 md:pb-0 lg:top-4"
        data-tour="add-funds-hero"
      >
        <TrustIllustration
          variant="add-funds"
          className="w-full max-w-[min(92vw,17.5rem)] sm:max-w-[20rem] md:max-w-[min(100%,18.5rem)] lg:max-w-[20rem] xl:max-w-[22.5rem]"
          label={t("Add money to your accounts")}
          priority
        />
        <p className="trust-caption mt-3 w-full max-w-[22rem] px-1 text-center text-pretty leading-relaxed sm:px-0">
          {t("Tap below to choose where funds land — your home service balance or international wallet.")}
        </p>
      </div>
      <form
        onSubmit={onSubmit}
        className="trust-page-columns-main w-full min-w-0 md:max-w-none md:justify-self-stretch"
      >
        <SelectField
          label="Fund target"
          name="target"
          value={fundTarget}
          onChange={(e) => setFundTarget(e.target.value as "SERVICE" | "SIMULATED")}
          options={targets}
        />
        <SelectField
          label="Payment method"
          name="method"
          options={[
            { value: "CARD", label: "Debit card" },
            { value: "BANK", label: "Bank transfer" },
            { value: "WIRE", label: "International wire" },
            { value: "USSD", label: "USSD / mobile money" },
          ]}
        />
        <Field
          label="Amount ({currency})"
          labelVars={{ currency: amountCurrency }}
          name="amount"
          type="number"
          min="1"
          step="0.01"
          required
        />
        {message && <AlertBanner variant="success">{message}</AlertBanner>}
        {error && <AlertBanner variant="error">{error}</AlertBanner>}
        <Button type="submit" disabled={loading || targets.length === 0} aria-busy={loading}>
          {loading ? "Processing…" : "Add Funds"}
        </Button>
      </form>
      <OtpDialog
        open={otpGate.open}
        approvalId={otpGate.otp?.id ?? null}
        expiresAt={otpGate.otp?.expiresAt ?? null}
        onClose={otpGate.close}
        onVerified={async () => {
          otpGate.clear();
          setMessage("Funds added successfully. Balances will update on your home screen.");
          await refresh();
          router.refresh();
        }}
      />
    </PageFrame>
  );
}

export default function AddFundsPage() {
  return (
    <DeskMoneyGate>
      <AddFundsForm />
    </DeskMoneyGate>
  );
}