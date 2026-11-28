"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useI18n } from "@/i18n/provider";
import { cn } from "@/lib/cn";

export function CurrencySetupBanner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { t } = useI18n();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(searchParams.get("setup") === "currency");
  }, [searchParams]);

  if (!open) return null;

  function dismiss() {
    setOpen(false);
    router.replace("/dashboard/settings", { scroll: false });
  }

  return (
    <div
      className={cn(
        "mb-4 rounded-[8px] border border-trust-primary/25 bg-trust-primary/10 px-4 py-3",
      )}
      role="status"
    >
      <p className="font-semibold text-foreground">{t("Choose your home account currency")}</p>
      <p className="trust-caption mt-1 text-trust-primary">
        {t("Select your ledger currency below. Bills, service balance, and referrals use this code.")}
      </p>
      <div className="mt-3 flex flex-wrap gap-3">
        <a
          href="#home-currency"
          className="text-sm font-semibold text-trust-primary underline-offset-2 hover:underline"
        >
          {t("Jump to currency")}
        </a>
        <button
          type="button"
          onClick={dismiss}
          className="text-sm font-semibold text-trust-muted underline-offset-2 hover:text-foreground hover:underline"
        >
          {t("Dismiss")}
        </button>
        <Link
          href="/dashboard"
          className="text-sm font-semibold text-trust-muted underline-offset-2 hover:text-foreground hover:underline"
        >
          {t("Skip for now")}
        </Link>
      </div>
    </div>
  );
}