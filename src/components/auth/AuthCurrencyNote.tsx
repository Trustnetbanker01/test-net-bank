"use client";

import Link from "next/link";
import { Globe2 } from "lucide-react";
import { useI18n } from "@/i18n/provider";

export function AuthCurrencyNote() {
  const { t } = useI18n();

  return (
    <div className="auth-currency-note" role="note">
      <div className="auth-currency-note__icon" aria-hidden>
        <Globe2 className="h-4 w-4 text-trust-primary" strokeWidth={2} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold tracking-tight text-foreground">
          {t("Home account currency")}
        </p>
        <p className="trust-caption mt-1 leading-relaxed text-trust-muted">
          {t(
            "After sign-in, open Profile & Settings to choose your ledger currency from the full ISO list.",
          )}
        </p>
        <Link
          href="/dashboard/settings#home-currency"
          className="mt-2 inline-flex text-xs font-semibold text-trust-primary underline-offset-2 hover:underline"
        >
          {t("Profile & Settings → Home account currency")}
        </Link>
      </div>
    </div>
  );
}