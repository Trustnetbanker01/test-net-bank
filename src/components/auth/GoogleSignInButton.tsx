"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { authErrorMessage } from "@/components/session";
import { useI18n } from "@/i18n/provider";
import { cn } from "@/lib/cn";
import { signInWithGoogle } from "@/lib/auth-mail";
import { accountFromSession } from "@/lib/desk-login";
import { whenDeskReady } from "@/lib/desk-sync";
import { firebaseAuth } from "@/lib/firebase";

export function GoogleSignInButton({
  className,
  next: nextOverride,
}: {
  className?: string;
  /** Falls back to ?next= query, then /dashboard */
  next?: string;
}) {
  const router = useRouter();
  const nextParam = useSearchParams().get("next");
  const next = nextOverride ?? nextParam ?? "/dashboard";
  const { t } = useI18n();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onGoogle() {
    if (busy) return;
    setError("");
    setBusy(true);
    try {
      await signInWithGoogle(false);
      const mail = firebaseAuth()?.currentUser?.email?.trim() ?? "";
      if (!mail) throw new Error("No account for that email.");
      await accountFromSession(mail);
      await whenDeskReady();
      router.push(next);
      router.refresh();
    } catch (e) {
      setError(authErrorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={cn("space-y-2", className)}>
      <button
        type="button"
        disabled={busy}
        onClick={() => void onGoogle()}
        className="trust-btn flex w-full min-h-11 items-center justify-center gap-2 border border-[color:var(--trust-border-strong)] bg-trust-chrome py-3 text-sm font-semibold text-foreground transition hover:border-trust-primary/40 hover:bg-trust-chrome-muted disabled:cursor-wait disabled:opacity-60"
        aria-busy={busy}
      >
        {busy ? <span className="btn-spin" aria-hidden /> : <GoogleMark />}
        {t("Continue with Google")}
      </button>
      {error ? (
        <p className="text-center text-xs font-medium text-red-600" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 18 18" width="18" height="18" aria-hidden className="shrink-0">
      <path
        fill="#4285F4"
        d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z"
      />
      <path
        fill="#34A853"
        d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z"
      />
      <path
        fill="#FBBC05"
        d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z"
      />
      <path
        fill="#EA4335"
        d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z"
      />
    </svg>
  );
}