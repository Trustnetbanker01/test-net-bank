"use client";

import Link from "next/link";
import { useState } from "react";
import { AlertBanner } from "@/components/ui/AlertBanner";
import { Button } from "@/components/ui/Button";
import { DevMailPreview } from "@/components/trust/DevMailPreview";

export function EmailVerificationBanner({
  email,
  verified,
  pendingEmail,
}: {
  email: string;
  verified: boolean;
  pendingEmail: string | null;
}) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [devPreview, setDevPreview] = useState<string | undefined>();

  if (verified && !pendingEmail) return null;

  async function resend() {
    setLoading(true);
    setMessage("");
    setDevPreview(undefined);
    const res = await fetch("/api/auth/resend-verification", { method: "POST" });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setMessage(data.error ?? "Could not resend.");
      return;
    }
    setMessage(data.message ?? "Verification email sent.");
    setDevPreview(data.devPreview);
  }

  const copy = pendingEmail
    ? `Confirm your new address (${pendingEmail}) from the link we emailed you.`
    : `Verify ${email} to secure transfers and profile changes.`;

  return (
    <div className="mb-4 space-y-2">
      <AlertBanner variant="warning">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <span>{copy}</span>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="secondary" disabled={loading} onClick={resend}>
              {loading ? "Sending…" : "Resend email"}
            </Button>
            <Link
              href="/verify-email/pending"
              className="trust-btn inline-flex items-center justify-center border border-[color:var(--trust-border-strong)] bg-trust-chrome px-3 py-2 text-sm font-semibold text-trust-primary"
            >
              View status
            </Link>
          </div>
        </div>
      </AlertBanner>
      {message && <AlertBanner variant="success">{message}</AlertBanner>}
      <DevMailPreview href={devPreview} />
    </div>
  );
}