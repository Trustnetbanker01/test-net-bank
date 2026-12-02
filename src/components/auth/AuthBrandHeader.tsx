"use client";

import { BankLogo } from "@/components/BankLogo";
import { useI18n } from "@/i18n/provider";
import { cn } from "@/lib/cn";

export function AuthBrandHeader({ className }: { className?: string }) {
  const { t } = useI18n();

  return (
    <header
      className={cn(
        "trust-auth-brand motion-safe:animate-trust-greeting-rise flex flex-col items-center text-center",
        className,
      )}
    >
      <div className="trust-auth-brand__glow" aria-hidden />
      <div className="relative z-[1]">
        <BankLogo size="lg" />
      </div>
      <p className="trust-auth-brand__name relative z-[1] mt-4 font-semibold tracking-tight text-foreground">
        <span className="trust-auth-brand__word motion-safe:animate-trust-wave-hand inline-block">
          {t("TrustNet")}
        </span>{" "}
        <span className="trust-auth-brand__word trust-auth-brand__word--accent motion-safe:animate-trust-live-pulse inline-block text-trust-primary">
          {t("Bank")}
        </span>
      </p>
      <p className="relative z-[1] mt-2 max-w-[16rem] text-xs leading-relaxed text-trust-muted sm:max-w-xs">
        {t("Private banking with motion-ready security")}
      </p>
    </header>
  );
}