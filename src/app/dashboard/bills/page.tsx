"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { PageFrame } from "@/components/trust/PageFrame";
import { AlertBanner } from "@/components/ui/AlertBanner";
import { Button } from "@/components/ui/Button";
import { Field, SelectField } from "@/components/ui/Field";
import { useConfirm } from "@/components/ui/ConfirmProvider";
import { DeskMoneyGate } from "@/components/trust/DeskMoneyGate";
import { useQuoteCurrency } from "@/hooks/useQuoteCurrency";
import { useFormatLedgerMoney } from "@/hooks/useDisplayMoney";
import { useI18n } from "@/i18n/provider";
import { OtpDialog } from "@/components/security/OtpDialog";
import { usePendingOtpGate } from "@/hooks/usePendingOtpGate";
import { billProvidersForCurrency } from "@/lib/bills-catalog";
function BillsContent() {
  const { t } = useI18n();
  const payCurrency = useQuoteCurrency();
  const formatLedger = useFormatLedgerMoney();
  const confirm = useConfirm();
  const providers = useMemo(
    () => (payCurrency ? billProvidersForCurrency(payCurrency) : []),
    [payCurrency],
  );
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const categories = useMemo(
    () => [...new Set(providers.map((p) => p.category))],
    [providers],
  );
  const [category, setCategory] = useState(categories[0] ?? "");
  const [provider, setProvider] = useState("");
  const otpGate = usePendingOtpGate();

  useEffect(() => {
    const nextCategory = categories[0] ?? "";
    setCategory(nextCategory);
    const inCategory = providers.filter((p) => p.category === nextCategory);
    setProvider(inCategory[0]?.provider ?? "");
  }, [providers, categories]);

  const providerOptions = providers.filter((p) => p.category === category);

  useEffect(() => {
    if (providerOptions.some((p) => p.provider === provider)) return;
    setProvider(providerOptions[0]?.provider ?? "");
  }, [providerOptions, provider]);

  async function payBill(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!payCurrency) return;
    setMessage("");
    setError("");
    const fd = new FormData(e.currentTarget);
    const amount = String(fd.get("amount") ?? "");
    const provider = String(fd.get("provider") ?? "");
    const ok = await confirm({
      title: "Confirm bill payment",
      descriptionRaw: t("Pay {amount} to {provider}?", {
        amount: formatLedger(Number(amount), payCurrency ?? "USD"),
        provider,
      }),
      confirmLabel: "Pay now",
    });
    if (!ok) return;
    const res = await fetch("/api/bills", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        category: fd.get("category"),
        provider: fd.get("provider"),
        reference: fd.get("reference"),
        amount: fd.get("amount"),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Payment failed");
      return;
    }
    if (otpGate.tryOpen(data)) {
      setMessage("Payment queued. Get the 6-digit OTP from an admin.");
      return;
    }
    setMessage("Bill paid successfully.");
    e.currentTarget.reset();
  }

  if (!payCurrency) return null;

  return (
    <PageFrame
      title="Pay Bills"
      subtitle="Pay utilities, mobile, and subscriptions in {currency} from your service balance."
      subtitleVars={{ currency: payCurrency }}
    >
      <form onSubmit={payBill}>
        <SelectField
          label="Category"
          name="category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          options={categories.map((c) => ({ value: c, label: c }))}
        />
        <SelectField
          label="Provider"
          name="provider"
          value={provider}
          onChange={(e) => setProvider(e.target.value)}
          options={providerOptions.map((p) => ({ value: p.provider, label: p.provider }))}
        />
        <Field label="Account or customer reference" name="reference" required />
        <Field
          label="Amount ({currency})"
          labelVars={{ currency: payCurrency }}
          name="amount"
          type="number"
          min="1"
          required
        />
        {message && <AlertBanner variant="success">{message}</AlertBanner>}
        {error && <AlertBanner variant="error">{error}</AlertBanner>}
        <Button type="submit">Pay now</Button>
      </form>
      <OtpDialog
        open={otpGate.open}
        approvalId={otpGate.otp?.id ?? null}
        expiresAt={otpGate.otp?.expiresAt ?? null}
        onClose={otpGate.close}
        onVerified={() => {
          otpGate.clear();
          setMessage("Bill paid successfully.");
        }}
      />
    </PageFrame>
  );
}

export default function BillsPage() {
  return (
    <DeskMoneyGate>
      <BillsContent />
    </DeskMoneyGate>
  );
}