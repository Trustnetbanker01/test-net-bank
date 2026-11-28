"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft, Home } from "lucide-react";
import {
  NAV_WAYFINDER_SHORTCUTS,
  navItemActive,
  resolveNavLabel,
} from "@/components/trust/nav-items";
import { cn } from "@/lib/cn";
import { useI18n } from "@/i18n/provider";

export function PageWayfinder({ className }: { className?: string }) {
  const pathname = usePathname();
  const { t } = useI18n();
  const onHome = pathname === "/dashboard";

  if (onHome) return null;

  const current = t(resolveNavLabel(pathname));

  return (
    <div
      className={cn(
        "trust-wayfinder animate-trust-fade-in lg:hidden",
        className,
      )}
    >
      <div className="flex min-w-0 items-center gap-2">
        <Link
          href="/dashboard"
          className="trust-wayfinder__back shrink-0"
          aria-label={t("Back to Home")}
        >
          <ChevronLeft className="h-4 w-4" aria-hidden />
          <Home className="h-3.5 w-3.5" aria-hidden />
          <span>{t("Home")}</span>
        </Link>
        <span className="trust-wayfinder__crumb truncate" aria-hidden>
          /
        </span>
        <span className="trust-wayfinder__current min-w-0 truncate font-semibold text-foreground">
          {current}
        </span>
      </div>
      <div className="trust-wayfinder__shortcuts" role="navigation" aria-label={t("Quick links")}>
        {NAV_WAYFINDER_SHORTCUTS.map((item) => {
          const Icon = item.icon;
          const active = navItemActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "trust-wayfinder__pill",
                active && "trust-wayfinder__pill--active",
              )}
              aria-current={active ? "page" : undefined}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden />
              <span className="truncate">{t(item.label)}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}