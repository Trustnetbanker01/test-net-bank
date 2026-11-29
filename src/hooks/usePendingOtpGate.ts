"use client";

import { useCallback, useState } from "react";
import {
  extractPendingApproval,
  type PendingApprovalPayload,
} from "@/lib/pending-approval";

export function usePendingOtpGate() {
  const [otp, setOtp] = useState<{ id: string; expiresAt: string } | null>(null);
  const [open, setOpen] = useState(false);
  const [waiting, setWaiting] = useState(false);

  const tryOpen = useCallback((data: PendingApprovalPayload | unknown) => {
    const pending = extractPendingApproval(data);
    if (!pending) return false;
    setOtp({ id: pending.approvalId, expiresAt: pending.expiresAt });
    setWaiting(true);
    setOpen(true);
    return true;
  }, []);

  const reopen = useCallback(() => {
    if (!otp) return;
    setOpen(true);
  }, [otp]);

  const close = useCallback(() => {
    setOpen(false);
  }, []);

  const clear = useCallback(() => {
    setOpen(false);
    setOtp(null);
    setWaiting(false);
  }, []);

  return {
    otp,
    open,
    waiting,
    tryOpen,
    reopen,
    close,
    clear,
    setOpen,
  };
}