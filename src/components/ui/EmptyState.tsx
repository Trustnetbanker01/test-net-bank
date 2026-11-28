"use client";

import {
  TrustIllustration,
  type TrustIllustrationVariant,
} from "@/components/illustrations/TrustIllustration";
import { useI18n } from "@/i18n/provider";
import { cn } from "@/lib/cn";

export function EmptyState({
  title,
  description,
  className,
  illustration,
}: {
  title: string;
  description?: string;
  className?: string;
  illustration?: TrustIllustrationVariant;
}) {
  const { t } = useI18n();

  return (
    <div
      className={cn(
        "flex flex-col items-center rounded-[8px] border border-dashed border-[color:var(--trust-border-strong)] bg-trust-chrome-muted/50 px-6 py-10 text-center",
        className,
      )}
    >
      {illustration ? (
        <TrustIllustration variant={illustration} className="mb-2 w-[min(100%,220px)]" />
      ) : null}
      <p className="mt-2 text-sm font-semibold text-foreground">{t(title)}</p>
      {description && <p className="trust-caption mt-1 max-w-xs">{t(description)}</p>}
    </div>
  );
}