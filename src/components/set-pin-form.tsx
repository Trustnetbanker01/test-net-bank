"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { toast } from "@/components/toast";
import { useI18n } from "@/i18n/provider";
import { addNote, alertsOf, patchUser, type BankUser } from "@/lib/bank";
import { setPinFormSchema, validateForm } from "@/lib/validation";

function digits(value: string) {
  return value.replace(/\D/g, "").slice(0, 4);
}

export function SetPinForm({
  user,
  onDone,
}: {
  user: BankUser;
  onDone?: () => void;
}) {
  const { t } = useI18n();
  const [pin, setPin] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function save(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    const check = validateForm(setPinFormSchema, { pin, confirmPin: confirm });
    if (!check.ok) {
      setError(t(check.error));
      return;
    }
    setError("");
    setBusy(true);
    try {
      patchUser(user.id, { pin });
      if (alertsOf(user).security) {
        addNote({
          userId: user.id,
          title: "PIN updated",
          body: "The transfer PIN for this account was set.",
        });
      }
      toast(t("PIN saved."));
      onDone?.();
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="space-y-0" onSubmit={save}>
      <Field
        label="4-digit PIN"
        name="pin"
        type="password"
        inputMode="numeric"
        autoComplete="new-password"
        maxLength={4}
        value={pin}
        error={error && !confirm ? error : undefined}
        onChange={(event) => {
          setPin(digits(event.target.value));
          setError("");
        }}
      />
      <Field
        label="Confirm PIN"
        name="confirmPin"
        type="password"
        inputMode="numeric"
        autoComplete="new-password"
        maxLength={4}
        value={confirm}
        error={error && confirm ? error : undefined}
        onChange={(event) => {
          setConfirm(digits(event.target.value));
          setError("");
        }}
      />
      {error ? (
        <p className="py-1 text-xs font-medium text-red-600" role="alert">
          {error}
        </p>
      ) : null}
      <Button type="submit" disabled={busy} aria-busy={busy}>
        {busy ? t("Saving…") : t("Save PIN")}
      </Button>
    </form>
  );
}
