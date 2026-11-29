"use client";

import { FormEvent, useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import { BusyActionButton } from "@/components/ui/BusyActionButton";
import { Button } from "@/components/ui/Button";
import { toast } from "@/components/toast";
import { useI18n } from "@/i18n/provider";
import { postAccount } from "@/lib/flow-api";
import { formatOtpCountdown, otpRemainingMs } from "@/lib/otp-security";

export function OtpDialog({
  open,
  approvalId,
  expiresAt,
  onClose,
  onVerified,
}: {
  open: boolean;
  approvalId: string | null;
  expiresAt: string | null;
  onClose: () => void;
  onVerified: () => void;
}) {
  const { t } = useI18n();
  const titleId = useId();
  const bodyId = useId();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!open) return;
    setCode("");
    setError("");
    setLoading(false);
    setNow(Date.now());
    const tick = window.setInterval(() => setNow(Date.now()), 1000);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !loading) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.clearInterval(tick);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, approvalId, loading, onClose]);

  if (!open || !approvalId || !expiresAt || typeof document === "undefined") return null;

  const expires = new Date(expiresAt);
  const expired = otpRemainingMs(expires, now) <= 0;

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (loading || expired || !approvalId) return;
    const digits = code.replace(/\s/g, "");
    if (!/^\d{6}$/.test(digits)) {
      setError("Enter the 6-digit OTP from an admin.");
      return;
    }
    setLoading(true);
    setError("");
    const result = await postAccount<{ status?: string; error?: string }>(
      `approvals/${approvalId}/verify`,
      { code: digits },
    );
    setLoading(false);
    if (result.error) {
      setError(result.error);
      toast(result.error);
      return;
    }
    toast(t("OTP accepted."));
    onVerified();
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
      onMouseDown={() => {
        if (!loading) onClose();
      }}
    >
      <div
        className="trust-card trust-card-elevated w-full max-w-md p-5 sm:p-6"
        role="dialog"
        aria-modal
        aria-labelledby={titleId}
        aria-describedby={bodyId}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <p className="trust-label text-trust-primary">{t("Security check")}</p>
        <h2 id={titleId} className="trust-section-title mt-1">
          {t("Get OTP from admin")}
        </h2>
        <p id={bodyId} className="trust-caption mt-2 text-pretty">
          {t(
            "For security purposes, get the 6-digit OTP from an admin. This security check expires in 24 hours.",
          )}
        </p>
        <p className="trust-caption mt-2">
          {t("Nothing moves until you enter the OTP an admin creates. Balances stay unchanged until verified.")}
        </p>
        <p className={`trust-mono mt-3 text-sm font-semibold ${expired ? "text-red-600" : "text-foreground"}`}>
          {expired
            ? t("This OTP request expired.")
            : t("Expires in {time}", { time: formatOtpCountdown(expires, now) })}
        </p>
        <form className="mt-4 space-y-3" onSubmit={submit}>
          <label className="block text-sm font-medium text-foreground">
            <span>{t("6-digit OTP")}</span>
            <input
              className="trust-field mt-1.5 w-full text-center tracking-[0.3em]"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={code}
              disabled={expired || loading}
              onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
            />
          </label>
          {error ? <p className="text-sm font-medium text-red-600">{error}</p> : null}
          <div className="flex flex-wrap justify-end gap-2 pt-1">
            <Button type="button" variant="secondary" disabled={loading} onClick={onClose}>
              {t("Close")}
            </Button>
            <BusyActionButton
              type="submit"
              busy={loading}
              disabled={expired}
              fullWidth={false}
              className="mt-0 min-w-[8.5rem]"
            >
              Submit OTP
            </BusyActionButton>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}