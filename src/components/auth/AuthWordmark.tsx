"use client";

import { TrustLogoMark } from "@/components/TrustLogoMark";
import { useI18n } from "@/i18n/provider";
import { cn } from "@/lib/cn";

export function AuthWordmark({ compact = false }: { compact?: boolean }) {
  const { t } = useI18n();

  return (
    <div
      className={cn("trust-auth-wordmark", compact && "trust-auth-wordmark--compact")}
      role="img"
      aria-label={`${t("TrustNet")} ${t("Bank")}`}
    >
      <div className="trust-auth-wordmark__mark">
        <span className="trust-auth-wordmark__ring" aria-hidden />
        <TrustLogoMark className="trust-auth-wordmark__logo" onDark={!compact} />
      </div>
      <p className="trust-auth-wordmark__name">
        <span className="trust-auth-wordmark__trust">{t("TrustNet")}</span>
        <span className="trust-auth-wordmark__bank">{t("Bank")}</span>
      </p>
    </div>
  );
}