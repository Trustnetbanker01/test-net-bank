"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { AlertBanner } from "@/components/ui/AlertBanner";
import { BankCard } from "@/components/ui/BankCard";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { authErrorMessage } from "@/components/session";
import { useI18n } from "@/i18n/provider";
import { sendPasswordReset } from "@/lib/auth-mail";
import { forgotPasswordSchema, validateForm } from "@/lib/validation";

export function ForgotForm() {
  const params = useSearchParams();
  const seeded = params.get("email") ?? "";
  const { t } = useI18n();
  const [address, setAddress] = useState(() =>
    validateForm(forgotPasswordSchema, { email: seeded.trim() }).ok ? seeded.trim() : "",
  );
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  return (
    <BankCard
      className="trust-card-spectacle trust-fit-viewport w-full min-w-0 max-w-full"
      title={t("Forgot password")}
      subtitle={t("Secure password recovery")}
    >
      {message ? (
        <AlertBanner variant="success">{message}</AlertBanner>
      ) : (
        <form
          className="space-y-1"
          autoComplete="off"
          onSubmit={(event) => {
            event.preventDefault();
            if (busy) return;
            const check = validateForm(forgotPasswordSchema, { email: address.trim() });
            if (!check.ok) {
              setMessage("");
              setError(t(check.error));
              return;
            }
            setBusy(true);
            setError("");
            void sendPasswordReset(address)
              .then(() => setMessage(t("A reset link is on its way to that address.")))
              .catch((reason: unknown) => setError(t(authErrorMessage(reason))))
              .finally(() => setBusy(false));
          }}
        >
          <Field
            label="Email"
            name="email"
            type="email"
            required
            autoComplete="email"
            value={address}
            onChange={(e) => {
              setAddress(e.target.value);
              setError("");
              setMessage("");
            }}
            error={error || undefined}
          />
          <Button type="submit" disabled={busy} aria-busy={busy} className="mt-2">
            {busy ? t("Sending…") : t("Send reset link")}
          </Button>
        </form>
      )}
      <p className="trust-caption mt-4 text-center">
        <Link href="/login" className="font-semibold text-trust-primary underline-offset-2 hover:underline">
          {t("Back to sign in")}
        </Link>
      </p>
    </BankCard>
  );
}