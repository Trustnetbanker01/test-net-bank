"use client";

import Image from "next/image";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { BankLogo } from "@/components/BankLogo";
import { cn } from "@/lib/cn";
import { AnimatedBalance } from "@/components/live/AnimatedBalance";
import { useDisplayAmount } from "@/hooks/useDisplayMoney";
import { useI18n } from "@/i18n/provider";
import { formatMoney } from "@/lib/format";

const CARD_BG = "/images/trustnet-virtual-card-bg.svg";

type AtmCardProps = {
  last4: string;
  hasCard?: boolean;
  holder: string;
  serviceBalance: number;
  serviceCurrency: string;
  hidden: boolean;
  onToggleHidden: () => void;
  mask: (value: string) => string;
  /** Omit for fluid responsive sizing */
  variant?: "mobile" | "desktop";
};

export function AtmCard({
  last4,
  holder,
  serviceBalance,
  serviceCurrency,
  hidden,
  onToggleHidden,
  mask,
  variant,
  hasCard = false,
}: AtmCardProps) {
  const { t } = useI18n();
  const displayed = useDisplayAmount(serviceBalance, serviceCurrency);
  const displayName = holder.trim().toUpperCase();
  const balanceMasked = mask(formatMoney(displayed.amount, displayed.currency));
  const panLast4 = (last4.replace(/\D/g, "").slice(-4) || "0000").padStart(4, "0");

  return (
    <div className="trust-atm-stage w-full" data-tour="home-card">
      <article
        className={cn(
          "trust-virtual-card trust-virtual-card--float trust-spectacle-tilt trust-virtual-card--holo relative w-full overflow-hidden text-white",
          variant === "mobile" && "min-h-[200px] sm:min-h-[218px]",
          variant === "desktop" && "min-h-[248px] xl:min-h-[268px]",
          !variant && "min-h-[200px] sm:min-h-[218px] lg:min-h-[248px] xl:min-h-[268px]",
        )}
        aria-label="TrustNet ATM card"
      >
        <div className="trust-card-edge-glow" aria-hidden />
        <Image
          src={CARD_BG}
          alt=""
          fill
          priority
          unoptimized
          sizes="(max-width: 1024px) 100vw, 420px"
          className="object-cover object-center"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-br from-black/20 via-transparent to-black/35"
          aria-hidden
        />
        <div className="trust-card-gleam" aria-hidden />

        <div
          className={cn(
            "relative z-[3] flex h-full flex-col",
            variant === "mobile" && "p-4 sm:p-5",
            variant === "desktop" && "p-6 lg:p-7",
            !variant && "p-4 sm:p-5 lg:p-7",
          )}
        >
          <div className="flex items-start justify-between gap-3">
            <BankLogo onCard size="sm" />
            <div className="flex items-center gap-3 pt-0.5 text-white/90">
              <span className="text-white/85">
                <ContactlessIcon />
              </span>
              <button
                type="button"
                onClick={onToggleHidden}
                className="trust-card-icon-btn cursor-pointer rounded p-0.5"
                aria-label={hidden ? "Show balance" : "Hide balance"}
              >
                {hidden ? (
                  <EyeOff className="h-[18px] w-[18px]" strokeWidth={2} />
                ) : (
                  <Eye className="h-[18px] w-[18px]" strokeWidth={2} />
                )}
              </button>
            </div>
          </div>

          <div className="trust-card-chip mt-5 h-9 w-[46px] shrink-0 rounded-[5px] border border-amber-300/40 bg-gradient-to-br from-[#f0dfa0] via-[#e5c35f] to-[#c99b2e]" />

          <p
            className={cn(
              "trust-card-pan trust-card-pan--settle mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono font-medium text-white sm:gap-x-3",
              variant === "desktop"
                ? "text-base tracking-[0.28em]"
                : "text-[13px] tracking-[0.2em] sm:text-[15px] sm:tracking-[0.26em]",
            )}
            aria-label={t("Card number ending {last4}", { last4: panLast4 })}
          >
            <span className="trust-pan-group">••••</span>
            <span className="trust-pan-group">••••</span>
            <span className="trust-pan-group">••••</span>
            <span className="trust-pan-group tracking-[0.18em] sm:tracking-[0.22em]">{panLast4}</span>
          </p>
          <p className="mt-2 text-xs text-blue-100/90">
            <Link href="/dashboard/cards" className="font-semibold underline underline-offset-2">
              {hasCard ? t("Manage cards") : t("Create new card")}
            </Link>
          </p>

          {displayName ? (
            <p className="mt-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-blue-100/95">
              {displayName}
            </p>
          ) : null}

          <div className="mt-auto border-t border-white/10 pt-3">
            <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-blue-200/90">
              {t("Service balance ({currency})", { currency: displayed.currency })}
            </p>
            <p
              className={cn(
                "trust-money trust-balance-reveal mt-1 font-semibold text-white",
                variant === "desktop"
                  ? "text-2xl leading-tight"
                  : "text-lg leading-tight sm:text-xl lg:text-2xl",
              )}
            >
              {hidden ? (
                balanceMasked
              ) : (
                <AnimatedBalance
                  value={displayed.amount}
                  format={(n) => mask(formatMoney(n, displayed.currency))}
                  className="inline text-white"
                />
              )}
            </p>
          </div>
        </div>
      </article>
    </div>
  );
}

function ContactlessIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" aria-hidden>
      <path
        d="M5.5 10.5c4-4 9.5-4 13.5 0M8.5 13.5c2.5-2.5 6-2.5 8.5 0M11.5 16.5c1-1 2.5-1 3.5 0"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}