"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { DeskIcon, type IconName } from "@/components/trust-desk/desk-icons";
import { BankLogo } from "@/components/BankLogo";
import { LanguageSelect } from "@/components/language-select";
import { SignOutButton } from "@/components/sign-out-button";
import { useAccount } from "@/components/use-account";
import { useI18n } from "@/i18n/provider";
import { cn } from "@/lib/cn";
import { loadBank, notesFor, subscribeBank, type BankUser } from "@/lib/bank";
import { TrustAuroraField } from "@/components/motion/TrustAuroraField";
import { AnimatedMain } from "@/components/trust-desk/AnimatedMain";
import { DESK_NAV_ITEMS, type DeskNavItem } from "@/components/trust-desk/desk-nav-items";

export function DeskTrustShell({ children }: { children: React.ReactNode }) {
  const { user } = useAccount();
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (!user) return;
    const read = () => {
      const state = loadBank();
      setUnread(notesFor(state, user.id).filter((n) => !n.read).length);
    };
    read();
    return subscribeBank(read);
  }, [user]);

  function refresh() {
    setRefreshing(true);
    router.refresh();
    window.setTimeout(() => setRefreshing(false), 600);
  }

  if (!user) {
    return <div className="trust-live-ambient min-h-screen bg-trust-surface">{children}</div>;
  }

  const isHome = pathname === "/dashboard";

  return (
    <div className="trust-live-ambient min-h-[100dvh] w-full min-w-0 overflow-x-clip bg-trust-surface lg:h-[100dvh] lg:max-h-[100dvh] lg:min-h-0 lg:overflow-hidden">
      <TrustAuroraField />
      <div className="mx-auto hidden h-full min-h-0 w-full max-w-7xl lg:flex xl:max-w-[88rem]">
        <DesktopSidebar user={user} pathname={pathname} />
        <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          <DesktopTopBar
            user={user}
            unread={unread}
            onRefresh={refresh}
            pathname={pathname}
            liveSyncing={refreshing}
          />
          <AnimatedMain className="min-h-0 flex-1 min-w-0 px-4 pb-10 pt-2 sm:px-6 lg:px-8 xl:px-10">
            {children}
          </AnimatedMain>
        </div>
        <DesktopSupport />
      </div>

      <div className="mx-auto flex h-[100dvh] max-h-[100dvh] w-full min-w-0 max-w-full flex-col overflow-hidden px-3.5 sm:px-5 md:px-6 lg:hidden">
        <header className="trust-mobile-topbar z-40 shrink-0 border-b border-[color:var(--trust-border)] pb-2.5 pt-[max(0.5rem,env(safe-area-inset-top))]">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="trust-icon-btn flex h-10 w-10 shrink-0 items-center justify-center"
              aria-label="Open menu"
            >
              <DeskIcon name="menu" className="h-[1.125rem] w-[1.125rem] text-foreground" />
            </button>
            <div className="min-w-0 flex-1">
              {isHome ? (
                <div className="flex justify-center animate-trust-fade-in">
                  <BankLogo centered />
                </div>
              ) : (
                <div className="text-center">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-trust-muted">
                    Blackworld
                  </p>
                  <PageTitle pathname={pathname} />
                </div>
              )}
            </div>
            <Link
              href="/dashboard/notifications"
              className="trust-icon-btn relative flex h-10 w-10 shrink-0 items-center justify-center"
              aria-label="Notifications"
            >
              <DeskIcon name="bell" className="h-4 w-4 text-trust-muted" />
              {unread > 0 ? (
                <span className="trust-live-badge absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-trust-primary" />
              ) : null}
            </Link>
            <Link href="/dashboard/settings" className="shrink-0" aria-label="Profile">
              <ProfileThumb user={user} size="md" />
            </Link>
          </div>
          <div className="trust-mobile-toolbar mt-2.5">
            <LanguageSelect />
            <button
              type="button"
              onClick={refresh}
              className="trust-icon-btn flex h-10 w-10 shrink-0 items-center justify-center"
              aria-label="Refresh"
            >
              <DeskIcon name="refresh" className={cn("h-4 w-4 text-trust-muted", refreshing && "animate-spin")} />
            </button>
          </div>
        </header>

        <AnimatedMain className="flex-1 min-h-0 min-w-0 pb-[5.75rem] pt-1 sm:pb-24">
          {children}
        </AnimatedMain>
        <MobileBottomNav pathname={pathname} />
        <MobileSupport pathname={pathname} />
        {menuOpen ? <MobileDrawer user={user} pathname={pathname} onClose={() => setMenuOpen(false)} /> : null}
      </div>
    </div>
  );
}

function PageTitle({ pathname }: { pathname: string }) {
  const { t } = useI18n();
  const item = DESK_NAV_ITEMS.find(
    (n) => pathname === n.href || (n.href !== "/dashboard" && pathname.startsWith(n.href)),
  );
  return (
    <p className="truncate text-sm font-semibold tracking-tight text-foreground">
      {t(item?.label ?? "Dashboard")}
    </p>
  );
}

function DesktopSidebar({ user, pathname }: { user: BankUser; pathname: string }) {
  const { t } = useI18n();
  return (
    <aside className="flex w-[252px] shrink-0 flex-col border-r border-[color:var(--trust-border)] bg-trust-chrome px-3 py-6 xl:w-[272px] xl:px-4">
      <BankLogo />
      <div className="mt-6 flex items-center gap-3 rounded-[8px] bg-trust-surface p-3">
        <ProfileThumb user={user} size="lg" />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-foreground">{user.name}</p>
        </div>
      </div>
      <nav className="trust-scroll-y mt-5 flex-1 overflow-y-auto" aria-label="Main">
        <ul className="space-y-0.5">
          {DESK_NAV_ITEMS.map((item) => {
            if (item.adminOnly && user.role !== "admin") return null;
            return (
              <li key={item.href}>
                <SidebarNavLink item={item} pathname={pathname} />
              </li>
            );
          })}
        </ul>
      </nav>
      <Link
        href="/dashboard/deposit"
        className="trust-btn trust-btn-primary mt-4 flex items-center justify-center gap-2 bg-trust-primary py-2.5 text-sm font-semibold text-white"
      >
        <DeskIcon name="plus" className="h-4 w-4" />
        {t("Deposit")}
      </Link>
      <div className="mt-3">
        <SignOutButton className="trust-btn w-full border border-[color:var(--trust-border-strong)] bg-trust-chrome text-sm font-semibold text-trust-primary" />
      </div>
    </aside>
  );
}

function DesktopTopBar({
  user,
  unread,
  onRefresh,
  pathname,
  liveSyncing,
}: {
  user: BankUser;
  unread: number;
  onRefresh: () => void;
  pathname: string;
  liveSyncing?: boolean;
}) {
  const { t } = useI18n();
  const titleKey =
    DESK_NAV_ITEMS.find(
      (n) => pathname === n.href || (n.href !== "/dashboard" && pathname.startsWith(n.href)),
    )?.label ?? "Dashboard";

  return (
    <header className="trust-chrome-bar sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-[color:var(--trust-border)] px-4 py-4 sm:px-6 lg:px-8">
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wider text-trust-muted">Blackworld</p>
        <h1 className="truncate text-lg font-semibold tracking-tight text-foreground">{t(titleKey)}</h1>
      </div>
      <div className="flex flex-wrap items-center justify-end gap-2">
        <LanguageSelect />
        <Link href="/dashboard/notifications" className="trust-icon-btn relative flex h-10 w-10 items-center justify-center">
          <DeskIcon name="bell" className="h-4 w-4 text-trust-muted" />
          {unread > 0 ? (
            <span className="trust-live-badge absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-trust-primary" />
          ) : null}
        </Link>
        <SignOutButton className="trust-btn hidden border border-[color:var(--trust-border-strong)] px-3 py-2 text-sm font-semibold text-trust-primary sm:inline-flex" />
        <button type="button" onClick={onRefresh} className="trust-icon-btn flex h-10 w-10 items-center justify-center" aria-label="Refresh">
          <DeskIcon name="refresh" className={cn("h-4 w-4 text-trust-muted", liveSyncing && "animate-spin")} />
        </button>
        <Link href="/dashboard/settings">
          <ProfileThumb user={user} size="md" />
        </Link>
      </div>
    </header>
  );
}

function ProfileThumb({ user, size = "md" }: { user: BankUser; size?: "md" | "lg" }) {
  const dim = size === "lg" ? "h-12 w-12" : "h-9 w-9";
  return (
    <div className={cn("overflow-hidden rounded-full border-2 border-trust-primary bg-trust-chrome-muted", dim)}>
      {user.photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={user.photo} alt="" className="h-full w-full object-cover" />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-trust-primary/10 text-xs font-bold text-trust-primary">
          {user.name.slice(0, 1)}
        </div>
      )}
    </div>
  );
}

function navItemActive(pathname: string, href: string) {
  return pathname === href || (href !== "/dashboard" && pathname.startsWith(href));
}

function SidebarNavLink({
  item,
  pathname,
  onNavigate,
}: {
  item: DeskNavItem;
  pathname: string;
  onNavigate?: () => void;
}) {
  const { t } = useI18n();
  const active = navItemActive(pathname, item.href);
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn("trust-nav-link", active && "trust-nav-link--active")}
    >
      <span className="trust-nav-link__icon" aria-hidden>
        <DeskIcon name={item.icon} className="h-4 w-4" />
      </span>
      <span className="min-w-0 truncate">{t(item.label)}</span>
    </Link>
  );
}

function MobileDrawer({
  user,
  pathname,
  onClose,
}: {
  user: BankUser;
  pathname: string;
  onClose: () => void;
}) {
  const { t } = useI18n();
  return (
    <div className="fixed inset-0 z-50 flex lg:hidden">
      <button
        type="button"
        className="animate-trust-drawer-backdrop absolute inset-0 bg-[color:var(--trust-overlay)] backdrop-blur-[2px]"
        aria-label="Close menu"
        onClick={onClose}
      />
      <aside className="relative z-10 flex h-full w-[min(320px,88vw)] flex-col border-r border-[color:var(--trust-border)] bg-trust-chrome animate-trust-slide-in-left">
        <div className="flex items-center justify-between border-b p-4">
          <BankLogo size="sm" />
          <button type="button" onClick={onClose} className="rounded-[8px] p-1">
            <DeskIcon name="close" className="h-5 w-5" />
          </button>
        </div>
        <nav className="trust-scroll-y flex-1 overflow-y-auto p-3">
          <ul className="space-y-0.5">
            {DESK_NAV_ITEMS.map((item) => {
              if (item.adminOnly && user.role !== "admin") return null;
              return (
                <li key={item.href}>
                  <SidebarNavLink item={item} pathname={pathname} onNavigate={onClose} />
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="space-y-3 border-t border-[color:var(--trust-border)] p-4">
          <p className="text-xs text-trust-muted">{t("Signed in as {email}", { email: user.email })}</p>
          <SignOutButton className="trust-btn w-full" onDone={onClose} />
        </div>
      </aside>
    </div>
  );
}

function MobileBottomNav({ pathname }: { pathname: string }) {
  const { t } = useI18n();
  const tabs: { href: string; label: string; icon: IconName }[] = [
    { href: "/dashboard", label: "Dashboard", icon: "home" },
    { href: "/dashboard/send", label: "Send", icon: "send" },
    { href: "/dashboard/transactions", label: "Activity", icon: "clock" },
    { href: "/dashboard/settings", label: "Settings", icon: "settings" },
  ];
  return (
    <nav className="trust-bottom-nav fixed bottom-0 left-0 right-0 z-40 sm:px-5" aria-label="Primary">
      <div className="trust-bottom-nav__dock">
        {tabs.slice(0, 2).map((tab) => (
          <MobileNavTab key={tab.href} tab={tab} pathname={pathname} />
        ))}
        <Link href="/dashboard/deposit" className="trust-bottom-fab trust-fab-spectacle" aria-label={t("Deposit")}>
          <DeskIcon name="plus" className="h-6 w-6" />
        </Link>
        {tabs.slice(2).map((tab) => (
          <MobileNavTab key={tab.href} tab={tab} pathname={pathname} />
        ))}
      </div>
    </nav>
  );
}

function MobileNavTab({
  tab,
  pathname,
}: {
  tab: { href: string; label: string; icon: IconName };
  pathname: string;
}) {
  const { t } = useI18n();
  const active = navItemActive(pathname, tab.href);
  return (
    <Link
      href={tab.href}
      aria-current={active ? "page" : undefined}
      className={cn("trust-bottom-tab", active && "trust-bottom-tab--active")}
    >
      <span className="trust-bottom-tab__icon" aria-hidden>
        <DeskIcon name={tab.icon} className="h-[1.125rem] w-[1.125rem]" />
      </span>
      <span className="max-w-full truncate px-0.5">{t(tab.label)}</span>
    </Link>
  );
}

function DesktopSupport() {
  return (
    <Link
      href="/dashboard/support"
      className="fixed bottom-8 right-8 z-30 hidden items-center gap-3 rounded-full border border-[color:var(--trust-border)] bg-trust-chrome py-2 pl-2 pr-4 lg:flex"
    >
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#25D366] text-white">
        <WhatsAppIcon />
      </span>
      <span className="text-sm font-semibold text-foreground">Live support</span>
    </Link>
  );
}

function MobileSupport({ pathname }: { pathname: string }) {
  if (pathname.startsWith("/dashboard/support")) return null;
  return (
    <div className="trust-mobile-support-fab fixed bottom-[6.25rem] right-3 z-30 lg:hidden">
      <Link
        href="/dashboard/support"
        className="flex size-12 items-center justify-center rounded-full border-2 border-trust-chrome bg-[#25D366] text-white shadow-md"
        aria-label="Support"
      >
        <WhatsAppIcon />
      </Link>
    </div>
  );
}

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6 fill-current" aria-hidden>
      <path d="M12 0C5.37 0 0 5.37 0 12c0 2.11.55 4.17 1.6 5.98L0 24l6.3-1.65A11.9 11.9 0 0012 24c6.63 0 12-5.37 12-12S18.63 0 12 0zm6.57 17.17c-.28.78-1.63 1.45-2.24 1.53-.57.08-1.32.12-2.14-.13-.5-.16-1.14-.35-1.97-.68-3.46-1.49-5.7-4.97-5.87-5.2-.17-.23-1.4-1.86-1.4-3.57 0-1.71.9-2.55 1.22-2.9.32-.35.7-.44.93-.44.23 0 .46.01.66.01.21 0 .5-.08.78.6.28.68.95 2.33 1.04 2.5.09.17.15.37.03.6-.12.23-.18.37-.37.57-.19.2-.39.45-.56.6-.19.17-.39.35-.17.69.23.34 1.01 1.67 2.17 2.71 1.49 1.33 2.75 1.75 3.14 1.95.39.2.62.17.85-.1.23-.28.98-1.14 1.24-1.53.26-.39.52-.33.85-.2.34.13 2.14 1.01 2.51 1.19.37.18.62.28.71.43.09.15.09.88-.19 1.66z" />
    </svg>
  );
}