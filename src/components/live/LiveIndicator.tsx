"use client";

import { cn } from "@/lib/cn";
import { useI18n } from "@/i18n/provider";
import { useLivePulse } from "./LivePulseProvider";

export function LiveIndicator({ className }: { className?: string }) {
  const { t } = useI18n();
  const { fetching } = useLivePulse();

  return (
    <span
      className={cn(
        "trust-live-chip inline-flex items-center gap-1.5 rounded-full border border-[color:var(--trust-border)] bg-trust-chrome px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-trust-muted",
        className,
      )}
      role="status"
      aria-live="polite"
    >
      <span
        className={cn(
          "trust-live-dot h-1.5 w-1.5 rounded-full bg-emerald-500",
          fetching ? "trust-live-dot--sync" : "animate-trust-live-pulse",
        )}
        aria-hidden
      />
      {t("Live")}
    </span>
  );
}