"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowLeftRight,
  Bell,
  Clock,
  Home,
  Menu,
  MessageCircle,
  Plus,
  RefreshCw,
  Shield,
  User,
  Users,
  X,
} from "lucide-react";
import { openLiveChat } from "@/components/live-chat";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { BankLogo } from "@/components/BankLogo";
import { DisplayCurrencyToggle } from "@/components/DisplayCurrencyToggle";
import { LanguageSelect } from "@/components/LanguageSelect";
import { ThemeToggle } from "@/components/ThemeToggle";
import { cn } from "@/lib/cn";
import type { SessionUser } from "@/lib/auth";
import { useI18n } from "@/i18n/provider";
import { LiveIndicator } from "@/components/live/LiveIndicator";
import { useLivePulse } from "@/components/live/LivePulseProvider";
import { navItemActive, resolveNavLabel } from "./nav-items";
import { NavMenuSections } from "./NavMenuSections";
import { TrustAuroraField } from "@/components/motion/TrustAuroraField";
import { AnimatedMain } from "./AnimatedMain";

export function TrustShell({
  user,
  unread,
  children,
}: {
  user: SessionUser;
  unread: number;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useI18n();
  const [menuOpen, setMenuOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(unread);
  const { pulse, fetching, tick } = useLivePulse();

  useEffect(() => {
    setUnreadCount(unread);
  }, [unread]);

  useEffect(() => {
    if (pulse) setUnreadCount(pulse.unread);
  }, [pulse?.unread]);

  function refresh() {
    void tick();
    router.refresh();
  }

  const adminDesk = user.role === "ADMIN";
  const isHome = adminDesk ? pathname === "/dashboard/admin" : pathname === "/dashboard";

  return (
    <div className="h-[100dvh] max-h-[100dvh] min-h-0 w-full min-w-0 overflow-hidden bg-trust-surface lg:min-h-[100dvh] lg:min-h-screen">
      {/* —— Desktop —— */}
      <div className="mx-auto hidden h-full min-h-0 w-full min-w-0 max-w-7xl lg:flex xl:max-w-[88rem] 2xl:max-w-[96rem]">
        <DesktopSidebar user={user} pathname={pathname} />
        <div className="trust-live-ambient trust-main-ambient relative flex min-h-0 min-w-0 flex-1 flex-col">
          <TrustAuroraField contained />
          <DesktopTopBar
            user={user}
            unread={unreadCount}
            onRefresh={refresh}
            pathname={pathname}
            liveSyncing={fetching}
          />
          <AnimatedMain className="relative z-[1] min-h-0 flex-1 min-w-0 px-4 pb-10 pt-2 sm:px-6 lg:px-8 xl:px-10">
            {children}
          </AnimatedMain>
        </div>
        <DesktopSupport />
      </div>

      {/* —— Mobile & tablet (reference home pattern) —— */}
      <div className="mx-auto flex h-full min-h-0 w-full min-w-0 max-w-full flex-1 flex-col overflow-hidden px-3 sm:px-5 md:max-w-3xl md:px-6 md:pt-[max(0.25rem,env(safe-area-inset-top))] lg:hidden">
        <header className="trust-mobile-topbar z-40 shrink-0 border-b border-[color:var(--trust-border)] pb-2.5 pt-[max(0.5rem,env(safe-area-inset-top))]">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="trust-icon-btn flex h-10 w-10 shrink-0 items-center justify-center"
              aria-label={t("Open menu")}
            >
              <Menu className="h-[1.125rem] w-[1.125rem] text-foreground" />
            </button>
            <div className="min-w-0 flex-1">
              {isHome ? (
                <div className="flex justify-center animate-trust-fade-in">
                  <BankLogo centered />
                </div>
              ) : (
                <div className="text-center">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-trust-muted">
                    TrustNet
                  </p>
                  <p className="truncate text-sm font-semibold tracking-tight text-foreground">
                    {t(resolveNavLabel(pathname))}
                  </p>
                </div>
              )}
            </div>
            <Link
              href="/dashboard/notifications"
              className="trust-icon-btn relative flex h-10 w-10 shrink-0 items-center justify-center"
              aria-label={t("Notifications")}
            >
              <Bell className="h-4 w-4 text-trust-muted" />
              {unreadCount > 0 && (
                <span className="trust-live-badge absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-trust-primary" />
              )}
            </Link>
            <Link
              href="/dashboard/settings"
              className="shrink-0"
              aria-label={t("Profile")}
            >
              <ProfileThumb user={user} size="md" />
            </Link>
          </div>
          <MobileHeaderToolbar onRefresh={refresh} liveSyncing={fetching} />
        </header>

        <div className="trust-live-ambient trust-main-ambient relative flex min-h-0 min-w-0 flex-1 flex-col">
          <TrustAuroraField contained />
          <AnimatedMain className="relative z-[1] flex-1 min-h-0 min-w-0 pb-[max(5.75rem,calc(env(safe-area-inset-bottom)+4.75rem))] pt-1 sm:pb-24">
            {children}
          </AnimatedMain>
        </div>
        <MobileBottomNav pathname={pathname} adminDesk={adminDesk} />
        <MobileSupport pathname={pathname} />

        {menuOpen && (
          <MobileDrawer
            user={user}
            pathname={pathname}
            onClose={() => setMenuOpen(false)}
          />
        )}
      </div>
    </div>
  );
}

function DesktopSidebar({
  user,
  pathname,
}: {
  user: SessionUser;
  pathname: string;
}) {
  const { t } = useI18n();
  return (
    <aside className="trust-sidebar flex w-[252px] shrink-0 flex-col border-r border-[color:var(--trust-border)] bg-trust-chrome px-3 py-6 xl:w-[272px] xl:px-4">
      <BankLogo />

      <nav
        className="trust-scroll-y mt-6 flex-1 overflow-y-auto pr-0.5"
        aria-label={t("Main")}
      >
        <NavMenuSections
          pathname={pathname}
          isAdmin={user.role === "ADMIN"}
        />
      </nav>

      {user.role !== "ADMIN" ? (
        <Link
          href="/dashboard/deposit"
          data-tour="nav-add-funds"
          className="trust-btn trust-btn-primary mt-4 flex items-center justify-center gap-2 bg-trust-primary py-2.5 text-sm font-semibold text-white"
        >
          <Plus className="h-4 w-4" />
          {t("Add Funds")}
        </Link>
      ) : null}
      <div className="mt-3">
        <LogoutButton variant="menu" />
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
  user: SessionUser;
  unread: number;
  onRefresh: () => void;
  pathname: string;
  liveSyncing?: boolean;
}) {
  const { t } = useI18n();
  const titleKey = resolveNavLabel(pathname);

  return (
    <header className="trust-chrome-bar sticky top-0 z-50 flex flex-wrap items-center justify-between gap-3 border-b border-[color:var(--trust-border)] px-4 py-4 sm:px-6 lg:px-8">
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wider text-trust-muted">
          {t("TrustNet Bank")}
        </p>
        <h1 className="trust-page-title-spectacle truncate text-lg font-semibold tracking-tight text-foreground">
          {t(titleKey)}
        </h1>
      </div>
      <div className="flex min-w-0 flex-1 flex-wrap items-center justify-end gap-2 sm:gap-2.5">
        <LiveIndicator className="hidden xl:inline-flex" />
        <DisplayCurrencyToggle density="compact" />
        <LanguageSelect />
        <Link
          href="/dashboard/notifications"
          className="trust-icon-btn relative flex h-10 w-10 items-center justify-center"
        >
          <Bell className="h-4 w-4 text-trust-muted" />
          {unread > 0 && (
            <span className="trust-live-badge absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-trust-primary" />
          )}
        </Link>
        <ThemeToggle size="md" />
        <LogoutButton variant="toolbar" />
        <button
          type="button"
          onClick={onRefresh}
          className="trust-icon-btn flex h-10 w-10 items-center justify-center"
          aria-label={t("Refresh")}
        >
          <RefreshCw
            className={cn(
              "h-4 w-4 text-trust-muted",
              liveSyncing && "animate-spin",
            )}
          />
        </button>
        <Link href="/dashboard/settings">
          <ProfileThumb user={user} size="md" />
        </Link>
      </div>
    </header>
  );
}

function MobileHeaderToolbar({
  onRefresh,
  liveSyncing,
}: {
  onRefresh: () => void;
  liveSyncing?: boolean;
}) {
  const { t } = useI18n();
  return (
    <div className="trust-mobile-toolbar mt-2.5">
      <DisplayCurrencyToggle density="compact" />
      <LanguageSelect />
      <ThemeToggle size="sm" />
      <LogoutButton variant="toolbar" />
      <button
        type="button"
        onClick={onRefresh}
        className="trust-icon-btn flex h-10 w-10 shrink-0 items-center justify-center"
        aria-label={t("Refresh")}
      >
        <RefreshCw
          className={cn(
            "h-4 w-4 text-trust-muted",
            liveSyncing && "animate-spin",
          )}
        />
      </button>
    </div>
  );
}

function MobileDrawer({
  user,
  pathname,
  onClose,
}: {
  user: SessionUser;
  pathname: string;
  onClose: () => void;
}) {
  const { t } = useI18n();
  return (
    <div className="fixed inset-0 z-50 flex lg:hidden">
      <button
        type="button"
        className="animate-trust-drawer-backdrop absolute inset-0 bg-[color:var(--trust-overlay)] backdrop-blur-[2px]"
        aria-label={t("Close menu")}
        onClick={onClose}
      />
      <aside className="trust-sidebar relative z-10 flex h-full w-[min(320px,88vw)] max-w-full flex-col border-r border-[color:var(--trust-border)] bg-trust-chrome animate-trust-slide-in-left sm:w-[360px]">
        <div className="flex items-center justify-between border-b p-4">
          <BankLogo size="sm" />
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-[8px] p-1"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <nav className="trust-scroll-y flex-1 overflow-y-auto p-3" aria-label={t("Main")}>
          <NavMenuSections
            pathname={pathname}
            isAdmin={user.role === "ADMIN"}
            onNavigate={onClose}
          />
        </nav>
        {user.role !== "ADMIN" ? (
          <Link
            href="/dashboard/deposit"
            className="trust-btn trust-btn-primary mx-3 mb-2 flex items-center justify-center gap-2 bg-trust-primary py-2.5 text-sm font-semibold text-white"
            onClick={onClose}
          >
            <Plus className="h-4 w-4" />
            {t("Add Funds")}
          </Link>
        ) : null}
        <div className="space-y-3 border-t border-[color:var(--trust-border)] p-4">
          <p className="text-xs text-trust-muted">
            {t("Signed in as {email}", { email: user.email })}
          </p>
          <LogoutButton variant="full" onDone={onClose} />
        </div>
      </aside>
    </div>
  );
}

function ProfileThumb({
  user,
  size = "md",
}: {
  user: SessionUser;
  size?: "md" | "lg";
}) {
  const dim = size === "lg" ? "h-12 w-12" : "h-9 w-9";
  return (
    <div
      className={cn(
        "overflow-hidden rounded-full border-2 border-trust-primary bg-trust-chrome-muted",
        dim,
      )}
    >
      {user.profilePicUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={user.profilePicUrl}
          alt=""
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-blue-100 text-xs font-bold text-trust-primary">
          {user.fullName.slice(0, 1)}
        </div>
      )}
    </div>
  );
}

function MobileBottomNav({
  pathname,
  adminDesk,
}: {
  pathname: string;
  adminDesk?: boolean;
}) {
  const { t } = useI18n();
  const memberTabs = [
    { href: "/dashboard", label: "Home", icon: Home },
    { href: "/dashboard/send", label: "Send", icon: ArrowLeftRight },
    { href: "/dashboard/transactions", label: "History", icon: Clock },
    { href: "/dashboard/settings", label: "Profile", icon: User },
  ];
  const adminTabs = [
    { href: "/dashboard/admin", label: "Admin Console", icon: Shield },
    { href: "/dashboard/notifications", label: "Alerts", icon: Bell },
    { href: "/dashboard/team", label: "Team", icon: Users },
    { href: "/dashboard/settings", label: "Profile", icon: User },
  ];
  const tabs = adminDesk ? adminTabs : memberTabs;

  return (
    <nav
      className="trust-bottom-nav fixed bottom-0 left-0 right-0 z-40 sm:px-5"
      aria-label={t("Primary")}
    >
      <div className="trust-bottom-nav__dock">
        {adminDesk ? (
          tabs.map((tab) => (
            <MobileNavTab key={tab.href} tab={tab} pathname={pathname} />
          ))
        ) : (
          <>
            {tabs.slice(0, 2).map((tab) => (
              <MobileNavTab key={tab.href} tab={tab} pathname={pathname} />
            ))}
            <Link
              href="/dashboard/deposit"
              data-tour="nav-add-funds"
              className="trust-bottom-fab"
              aria-label={t("Add Funds")}
            >
              <Plus className="h-6 w-6" strokeWidth={2.35} />
            </Link>
            {tabs.slice(2).map((tab) => (
              <MobileNavTab key={tab.href} tab={tab} pathname={pathname} />
            ))}
          </>
        )}
      </div>
    </nav>
  );
}

function MobileNavTab({
  tab,
  pathname,
}: {
  tab: { href: string; label: string; icon: typeof Home };
  pathname: string;
}) {
  const { t } = useI18n();
  const active = navItemActive(pathname, tab.href);
  const Icon = tab.icon;
  return (
    <Link
      href={tab.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "trust-bottom-tab",
        active && "trust-bottom-tab--active trust-bottom-tab--spectacle",
      )}
    >
      <span className="trust-bottom-tab__icon" aria-hidden>
        <Icon
          className="h-[1.125rem] w-[1.125rem]"
          strokeWidth={active ? 2.35 : 2}
        />
      </span>
      <span className="max-w-full truncate px-0.5">{t(tab.label)}</span>
    </Link>
  );
}

function DesktopSupport() {
  const { t } = useI18n();
  return (
    <button
      type="button"
      onClick={() => openLiveChat()}
      className="fixed bottom-8 right-8 z-30 hidden items-center gap-3 rounded-full border border-[color:var(--trust-border)] bg-trust-chrome py-2 pl-2 pr-4 text-left lg:flex"
    >
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-trust-primary text-white">
        <MessageCircle className="h-5 w-5" aria-hidden />
      </span>
      <span className="text-sm font-semibold text-foreground">{t("Live chat")}</span>
    </button>
  );
}

function MobileSupport({ pathname }: { pathname: string }) {
  const { t } = useI18n();
  if (pathname.startsWith("/dashboard/settings")) {
    return null;
  }

  return (
    <div className="trust-mobile-support-fab fixed bottom-[6.25rem] right-3 z-30 lg:hidden">
      <button
        type="button"
        onClick={() => openLiveChat()}
        className="flex size-12 items-center justify-center rounded-full border-2 border-trust-chrome bg-trust-primary text-white shadow-md"
        aria-label={t("Live chat")}
      >
        <MessageCircle className="h-6 w-6" aria-hidden />
      </button>
    </div>
  );
}
