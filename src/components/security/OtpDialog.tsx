"use client";

import { OtpDialog as CoreOtpDialog } from "@/components/otp-dialog";
import { useI18n } from "@/i18n/provider";

export function OtpDialog({
  open,
  approvalId,
  expiresAt,
  onClose,
  onVerified,
  title,
  body,
}: {
  open: boolean;
  approvalId: string | null;
  expiresAt: string | null;
  onClose: () => void;
  onVerified: () => void;
  title?: string;
  body?: string;
}) {
  const { t } = useI18n();
  return (
    <CoreOtpDialog
      open={open}
      approvalId={approvalId}
      expiresAt={expiresAt}
      onClose={onClose}
      onVerified={onVerified}
      title={title ?? t("Get OTP from admin")}
      body={
        body ??
        t(
          "For security purposes, get the 6-digit OTP from an admin. This security check expires in 24 hours.",
        )
      }
    />
  );
}