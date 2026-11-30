"use client";

import Link from "next/link";
import { Menu } from "lucide-react";
import {
  itemsForSection,
  NAV_SECTIONS,
  navItemActive,
} from "@/components/trust/nav-items";
import { cn } from "@/lib/cn";
import { useI18n } from "@/i18n/provider";
import { usePathname } from "next/navigation";
import { useAccount } from "@/components/use-account";

/** Grouped shortcuts so mobile users see the full app map from Home. */
export function HomeFeatureNav() {
  const { t } = useI18n();
  const pathname = usePathname();
  const { user } = useAccount();
  const adminDesk = user?.role === "admin";
  if (adminDesk) return null;

  const sections = NAV_SECTIONS.filter((s) => s.id !== "overview" && s.id !== "admin");

  return (
    <section
      className="trust-feature-nav trust-card trust-card-elevated p-4 sm:p-5 lg:hidden"
      aria-label={t("Explore the app")}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="trust-section-title">{t("Explore")}</h2>
        <span className="trust-caption flex items-center gap-1 text-trust-muted">
          <Menu className="h-3.5 w-3.5" aria-hidden />
          {t("or use the menu")}
        </span>
      </div>
      <div className="space-y-4">
        {sections.map((section) => {
          const items = itemsForSection(section, { includeAdmin: false });
          if (!items.length) return null;
          return (
            <div key={section.id}>
              <p className="trust-nav-section__title mb-2">{t(section.title)}</p>
              <ul className="grid grid-cols-2 gap-2.5 min-[400px]:grid-cols-3 sm:gap-3">
                {items.map((item) => {
                  const Icon = item.icon;
                  const active = navItemActive(pathname, item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={cn(
                          "trust-feature-nav__link",
                          active && "trust-feature-nav__link--active",
                        )}
                        aria-current={active ? "page" : undefined}
                      >
                        <span className="trust-feature-nav__icon" aria-hidden>
                          <Icon className="h-4 w-4" strokeWidth={2} />
                        </span>
                        <span className="truncate text-[11px] font-semibold leading-tight sm:text-xs">
                          {t(item.label)}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}