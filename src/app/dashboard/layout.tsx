"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { DashboardLiveSync } from "@/components/live/DashboardLiveSync";
import { LivePulseProvider } from "@/components/live/LivePulseProvider";
import { DeskProvider } from "@/components/desk-provider";
import { DeskRunner } from "@/components/desk-runner";
import { RequireSession } from "@/components/require-session";
import { SignOutButton } from "@/components/sign-out-button";
import { PushSubscribePrompt } from "@/components/trust/PushSubscribePrompt";
import { TrustShell } from "@/components/trust/TrustShell";
import { DisplayCurrencySync } from "@/components/DisplayCurrencySync";
import { BankProvider, useAccount } from "@/components/use-account";
import { useI18n } from "@/i18n/provider";
import { sessionFromBankUser } from "@/lib/auth";
import { hasTransferPin, loadBank, notesFor, subscribeBank } from "@/lib/bank";
import { useState } from "react";

const ADMIN_ROUTES = [
  "/dashboard/admin",
  "/dashboard/settings",
  "/dashboard/notifications",
  "/dashboard/create",
  "/dashboard/team",
];

const ADMIN_ONLY_ROUTES = ["/dashboard/admin", "/dashboard/team"];

function adminOnlyRoute(path: string) {
  return ADMIN_ONLY_ROUTES.some((route) => path === route || path.startsWith(`${route}/`));
}

function createRoute(path: string) {
  return path === "/dashboard/create" || path.startsWith("/dashboard/create/");
}

const PIN_ROUTES = ["/dashboard/send", "/dashboard/batch", "/dashboard/schedule"];

function adminRoute(path: string) {
  return ADMIN_ROUTES.some((route) => path === route || path.startsWith(`${route}/`));
}

function pinRoute(path: string) {
  return PIN_ROUTES.some((route) => path === route || path.startsWith(`${route}/`));
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireSession>
      <BankProvider>
        <DisplayCurrencySync />
        <LivePulseProvider intervalMs={8_000}>
          <DashboardGate>{children}</DashboardGate>
        </LivePulseProvider>
      </BankProvider>
    </RequireSession>
  );
}

function DashboardGate({ children }: { children: React.ReactNode }) {
  const { state, user } = useAccount();
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useI18n();
  const [unread, setUnread] = useState(0);
  const adminDesk = user?.role === "admin" && user.status === "active";
  const allowed = adminRoute(pathname);
  const needsPin = Boolean(user && user.status === "active" && pinRoute(pathname) && !hasTransferPin(user));

  useEffect(() => {
    if (!user) return;
    const read = () => {
      const bank = loadBank();
      setUnread(notesFor(bank, user.id).filter((n) => !n.read).length);
    };
    read();
    return subscribeBank(read);
  }, [user]);

  useEffect(() => {
    if (adminDesk && !allowed) router.replace("/dashboard/admin");
  }, [adminDesk, allowed, router]);

  useEffect(() => {
    if (!user || user.status !== "active") return;
    if (user.role === "admin") return;
    if (adminOnlyRoute(pathname)) {
      router.replace("/dashboard");
      return;
    }
    if (createRoute(pathname) && !user.canCreate) {
      router.replace("/dashboard");
    }
  }, [user, pathname, router]);

  useEffect(() => {
    if (needsPin) router.replace(`/dashboard/pin?next=${encodeURIComponent(pathname)}`);
  }, [needsPin, pathname, router]);

  if (!state) return <div className="app-hold" />;
  if (adminDesk && !allowed) return <div className="app-hold" />;
  if (!user || user.status !== "active") {
    return (
      <div className="trust-scroll-area mx-auto max-w-lg p-6">
        <div className="trust-card trust-card-elevated p-6 text-center">
          <p className="trust-label">{t("Account")}</p>
          <h1 className="trust-page-title mt-2">
            {user ? t("This account is inactive.") : t("No account")}
          </h1>
          {!user ? <p className="trust-caption mt-2">{t("This sign-in has no account.")}</p> : null}
          <SignOutButton className="trust-btn trust-btn-primary mt-6 w-full py-2.5 text-sm font-semibold text-white" />
        </div>
      </div>
    );
  }
  if (needsPin) return <div className="app-hold" />;

  return (
    <DeskProvider userId={user.id}>
      <DashboardLiveSync />
      <TrustShell user={sessionFromBankUser(user)} unread={unread}>
        <DeskRunner />
        {children}
        <PushSubscribePrompt userId={user.id} />
      </TrustShell>
    </DeskProvider>
  );
}