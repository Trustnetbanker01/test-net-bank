"use client";

import { Button } from "@/components/ui/Button";
import { ButtonLink } from "@/components/ui/Button";
import { useI18n } from "@/i18n/provider";
import { cn } from "@/lib/cn";

/** Persistent CTA while an action waits for admin OTP (button stays after loading ends). */
export function OtpPendingBar({
  waiting,
  onOpenOtp,
  className,
  backHref = "/dashboard",
}: {
  waiting: boolean;
  onOpenOtp: () => void;
  className?: string;
  backHref?: string;
}) {
  const { t } = useI18n();
  if (!waiting) return null;

  return (
    <div
      className={cn(
        "trust-otp-pending-bar flex flex-col gap-2 rounded-[var(--trust-radius-card)] border border-[color:var(--trust-primary)]/25 bg-trust-primary/[0.06] p-4",
        className,
      )}
      role="status"
    >
      <p className="text-sm font-medium text-foreground">
        {t("For security purposes, get the 6-digit OTP from an admin. Nothing has moved yet.")}
      </p>
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="primary" fullWidth={false} className="mt-0 min-w-[10rem] flex-1" onClick={onOpenOtp}>
          {t("Get OTP from admin")}
        </Button>
        <ButtonLink href={backHref} variant="secondary" className="mt-0 min-w-[8rem] flex-1 text-center">
          {t("Back to dashboard")}
        </ButtonLink>
      </div>
    </div>
  );
}