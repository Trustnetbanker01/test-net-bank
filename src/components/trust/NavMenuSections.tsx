"use client";

import Link from "next/link";
import {
  itemsForSection,
  NAV_SECTIONS,
  navItemActive,
  type NavItem,
} from "@/components/trust/nav-items";
import { cn } from "@/lib/cn";
import { useI18n } from "@/i18n/provider";

function SidebarNavLink({
  item,
  pathname,
  onNavigate,
}: {
  item: NavItem;
  pathname: string;
  onNavigate?: () => void;
}) {
  const { t } = useI18n();
  const active = navItemActive(pathname, item.href);
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      data-nav={item.href}
      aria-current={active ? "page" : undefined}
      className={cn("trust-nav-link", active && "trust-nav-link--active")}
    >
      <span className="trust-nav-link__icon" aria-hidden>
        <Icon className="h-4 w-4" strokeWidth={2} />
      </span>
      <span className="min-w-0 truncate">{t(item.label)}</span>
    </Link>
  );
}

export function NavMenuSections({
  pathname,
  isAdmin,
  onNavigate,
  className,
}: {
  pathname: string;
  isAdmin: boolean;
  onNavigate?: () => void;
  className?: string;
}) {
  const { t } = useI18n();

  return (
    <div className={cn("trust-nav-sections space-y-5", className)}>
      {NAV_SECTIONS.map((section) => {
        const items = itemsForSection(section, {
          includeAdmin: isAdmin,
          adminDeskOnly: isAdmin,
        });
        if (!items.length) return null;
        return (
          <section key={section.id} className="trust-nav-section">
            <h2 className="trust-nav-section__title">{t(section.title)}</h2>
            <ul className="mt-1.5 space-y-0.5">
              {items.map((item) => (
                <li key={item.href}>
                  <SidebarNavLink
                    item={item}
                    pathname={pathname}
                    onNavigate={onNavigate}
                  />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}