"use client";

import { useCallback, useState } from "react";
import { isPendingApproval, type PendingApprovalPayload } from "@/lib/pending-approval";

export function usePendingOtpGate() {
  const [otp, setOtp] = useState<{ id: string; expiresAt: string } | null>(null);
  const [open, setOpen] = useState(false);

  const tryOpen = useCallback((data: PendingApprovalPayload) => {
    if (!isPendingApproval(data)) return false;
    setOtp({ id: data.approvalId, expiresAt: data.expiresAt });
    setOpen(true);
    return true;
  }, []);

  const close = useCallback(() => {
    setOpen(false);
  }, []);

  const clear = useCallback(() => {
    setOpen(false);
    setOtp(null);
  }, []);

  return { otp, open, tryOpen, close, clear, setOpen };
}