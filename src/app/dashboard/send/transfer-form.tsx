"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { PageFrame } from "@/components/trust/PageFrame";
import { DeskMoneyGate } from "@/components/trust/DeskMoneyGate";
import { useDesk } from "@/components/desk-provider";
import { OtpPendingBar } from "@/components/trust/OtpPendingBar";
import { toast } from "@/components/toast";
import { useAccount } from "@/components/use-account";
import { AlertBanner } from "@/components/ui/AlertBanner";
import { BusyActionButton } from "@/components/ui/BusyActionButton";
import { postAccount } from "@/lib/flow-api";
import { BankNameSelect } from "@/components/BankNameSelect";
import { CurrencySelect } from "@/components/CurrencySelect";
import { Field } from "@/components/ui/Field";
import { CURRENCIES, currencyLabel, isMoneyCode } from "@/lib/currencies";
import { useConfirm } from "@/components/ui/ConfirmProvider";
import { useQuoteCurrency } from "@/hooks/useQuoteCurrency";
import { useI18n } from "@/i18n/provider";
import { OtpDialog } from "@/components/security/OtpDialog";
import { usePendingOtpGate } from "@/hooks/usePendingOtpGate";
import { recordFromFormData, transferFormSchema, validateForm } from "@/lib/validation";

function TransferFormInner() {
  const router = useRouter();
  const { t } = useI18n();
  const { desk, refresh } = useDesk();
  const confirm = useConfirm();
  const quoteCurrency = useQuoteCurrency();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [currency, setCurrency] = useState("");
  const [bank, setBank] = useState("");
  const [swift, setSwift] = useState("");
  const [senderName, setSenderName] = useState("");
  const [heldTransferId, setHeldTransferId] = useState<string | null>(null);
  const [pin, setPin] = useState("");
  const { user } = useAccount();
  const otpGate = usePendingOtpGate();

  const currencyOptions = useMemo(() => CURRENCIES, []);

  useEffect(() => {
    if (!quoteCurrency) return;
    setCurrency((prev) => (isMoneyCode(prev) ? prev : quoteCurrency));
  }, [quoteCurrency]);

  useEffect(() => {
    if (desk?.user.fullName) setSenderName(desk.user.fullName);
  }, [desk?.user.fullName]);

  useEffect(() => {
    setBank("");
    setSwift("");
  }, [currency]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const fd = new FormData(e.currentTarget);
    const bankName = String(fd.get("bankName") ?? bank).trim();
    const payload = {
      ...recordFromFormData(fd),
      senderName,
      bankName: bankName || bank,
      swiftCode: swift || fd.get("swiftCode"),
      currency,
    };
    const check = validateForm(transferFormSchema, payload);
    if (!check.ok) {
      setError(check.error);
      return;
    }
    const amount = String(fd.get("amount") ?? "");
    const recipientName = String(check.data.recipientName ?? "");
    const cur = String(check.data.currency ?? currency);
    if (!bankName) {
      setError("Choose a bank");
      return;
    }

    const ok = await confirm({
      title: "Confirm transfer",
      descriptionRaw: t("Send {amount} {currency} to {name}? This transfer starts as pending.", {
        amount,
        currency: cur,
        name: recipientName,
      }),
      confirmLabel: "Submit transfer",
    });
    if (!ok || !user) return;
    if (pin !== user.pin) {
      const message = t("PIN does not match this account.");
      setError(message);
      toast(message);
      return;
    }

    setLoading(true);
    const result = await postAccount<{
      status?: string;
      id?: string;
      txId?: string;
      expiresAt?: string;
    }>("payments", {
      holder: recipientName,
      bank: bankName,
      account: String(check.data.recipientAccount ?? ""),
      routing: String(check.data.routingNumber ?? ""),
      swift: check.data.swiftCode || swift || "",
      note: String(check.data.remark ?? ""),
      amount: Number(amount),
      currency: cur,
    });
    setLoading(false);
    if (result.error) {
      setError(t(result.error));
      return;
    }
    if (otpGate.tryOpen(result.body)) {
      toast(t("For security purposes, get the OTP from an admin."));
      setHeldTransferId(result.body?.txId ?? result.body?.id ?? null);
      return;
    }
    await refresh();
    if (result.body?.txId) router.push(`/dashboard/receipt/${result.body.txId}`);
    else router.push("/dashboard/approvals");
    router.refresh();
  }

  if (!quoteCurrency || !currency) return null;

  return (
    <PageFrame
      title="Send Money"
      subtitle="After you submit, an admin OTP is required. Nothing debits until you enter the 6-digit code."
      wide
    >
      <form onSubmit={onSubmit} className="md:grid md:grid-cols-2 md:gap-x-6 xl:max-w-4xl">
        <Field
          label="Sender name"
          name="senderName"
          value={senderName}
          onChange={(e) => setSenderName(e.target.value)}
          required
        />
        <Field label="Recipient account number" name="recipientAccount" required />
        <Field label="Recipient account name" name="recipientName" required />
        <h2 className="trust-label py-2 md:col-span-2">{t("Transfer details")}</h2>
        <div className="py-2">
          <label className="text-sm font-medium text-foreground/90">{t("Currency")}</label>
          <input type="hidden" name="currency" value={currency} />
          <div className="mt-1.5">
            <CurrencySelect
              label={t("Currency")}
              value={currency}
              onChange={setCurrency}
              options={currencyOptions.map((item) => ({
                code: item.code,
                label: `${item.code} — ${currencyLabel(item.code)}`,
              }))}
            />
          </div>
        </div>
        <Field
          label="Amount ({currency})"
          labelVars={{ currency }}
          name="amount"
          type="number"
          step="0.01"
          min="0"
          required
        />
        <div className="md:col-span-2">
          <BankNameSelect
            currency={currency}
            bank={bank}
            onBank={setBank}
            onSwift={setSwift}
          />
        </div>
        <Field
          label="SWIFT / BIC (optional)"
          name="swiftCode"
          value={swift}
          onChange={(e) => setSwift(e.target.value)}
        />
        <Field label="Remark" name="remark" className="md:col-span-2" />
        <Field
          label="Transfer PIN (4 digits)"
          name="pin"
          type="password"
          inputMode="numeric"
          autoComplete="off"
          maxLength={4}
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
          className="md:col-span-2"
          required
        />
        <div className="space-y-3 md:col-span-2">
          {error && <AlertBanner variant="error">{error}</AlertBanner>}
          <OtpPendingBar waiting={otpGate.waiting} onOpenOtp={otpGate.reopen} />
          <BusyActionButton type="submit" busy={loading}>
            Submit transfer
          </BusyActionButton>
        </div>
      </form>
      <OtpDialog
        open={otpGate.open}
        approvalId={otpGate.otp?.id ?? null}
        expiresAt={otpGate.otp?.expiresAt ?? null}
        onClose={otpGate.close}
        onVerified={async () => {
          otpGate.clear();
          await refresh();
          if (heldTransferId) router.push(`/dashboard/receipt/${heldTransferId}`);
          else router.push("/dashboard/approvals");
          router.refresh();
        }}
      />
    </PageFrame>
  );
}

export function TransferForm() {
  return (
    <DeskMoneyGate>
      <TransferFormInner />
    </DeskMoneyGate>
  );
}