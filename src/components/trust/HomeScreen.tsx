"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Building2,
  Clock,
  CreditCard,
  FileText,
  Mail,
  Gift,
  MessageSquare,
  Plus,
  Send,
} from "lucide-react";
import { AtmCard } from "@/components/trust/AtmCard";
import { cn } from "@/lib/cn";
import { greetingForHour } from "@/lib/constants";
import { formatMoney } from "@/lib/format";
import { AnimatedBalance } from "@/components/live/AnimatedBalance";
import { LiveInsightPanel } from "@/components/live/LiveInsightPanel";
import { HomeRecentActivity } from "@/components/trust/HomeRecentActivity";
import { useDesk } from "@/components/desk-provider";
import { useConfirm } from "@/components/ui/ConfirmProvider";
import { useDisplayAmount } from "@/hooks/useDisplayMoney";
import { OtpDialog } from "@/components/security/OtpDialog";
import { usePendingOtpGate } from "@/hooks/usePendingOtpGate";
import type { PendingApprovalPayload } from "@/lib/pending-approval";
import { OtpPendingBar } from "@/components/trust/OtpPendingBar";
import { toast } from "@/components/toast";
import { useAccount } from "@/components/use-account";
import { useI18n } from "@/i18n/provider";
import { postAccount } from "@/lib/flow-api";
import { HomeFeatureNav } from "@/components/trust/HomeFeatureNav";

type HomeScreenProps = {
  firstName: string;
  serviceBalance: number;
  serviceCurrency: string;
  accountBalance: number;
  walletCurrency: string;
  cardLast4: string;
  hasCard?: boolean;
  cardHolder: string;
  simulatedAccountId: string;
  totalUsers?: number;
  activeUsers?: number;
  /** When true, balances and card came from `/api/desk` (not SSR placeholders). */
  deskReady?: boolean;
  profilePicUrl?: string | null;
};

export function HomeScreen(props: HomeScreenProps) {
  return (
    <>
      <div className="lg:hidden">
        <HomeMobile {...props} />
      </div>
      <div className="hidden lg:block">
        <HomeDesktop {...props} />
      </div>
    </>
  );
}

function useHomeState(
  props: Pick<
    HomeScreenProps,
    "accountBalance" | "simulatedAccountId" | "serviceBalance" | "walletCurrency"
  > & {
    onPendingApproval?: (data: PendingApprovalPayload) => boolean;
  },
) {
  const { t } = useI18n();
  const confirm = useConfirm();
  const { refresh } = useDesk();
  const { user } = useAccount();
  const [hidden, setHidden] = useState(false);
  const [simulated, setSimulated] = useState(props.accountBalance);

  const [editingUsd, setEditingUsd] = useState(false);
  const [editPin, setEditPin] = useState("");

  useEffect(() => {
    if (!editingUsd) setSimulated(props.accountBalance);
  }, [props.accountBalance, editingUsd]);

  async function saveSimulated(amount: number) {
    if (!props.simulatedAccountId || !user) return;
    if (editPin !== user.pin) {
      toast(t("PIN does not match this account."));
      return;
    }
    const delta = Math.round((amount - simulated) * 100) / 100;
    if (Math.abs(delta) < 0.001) {
      setSimulated(amount);
      return;
    }
    const currency = props.walletCurrency || "USD";
    const result =
      delta > 0
        ? await postAccount("deposits", { amount: delta, method: "wire" })
        : await postAccount("payments", {
            holder: "Wallet adjustment",
            bank: "TrustNet",
            account: user.email,
            routing: "",
            swift: "",
            note: "International wallet decrease",
            amount: Math.abs(delta),
            currency,
          });
    if (result.error) {
      toast(t(result.error));
      return;
    }
    if (props.onPendingApproval?.(result.body as PendingApprovalPayload)) {
      toast(t("For security purposes, get the OTP from an admin."));
      return;
    }
    setSimulated(amount);
    setEditPin("");
    await refresh();
  }

  const [draftUsd, setDraftUsd] = useState("");

  function startEditUsd() {
    setDraftUsd(String(simulated));
    setEditingUsd(true);
  }

  async function commitEditUsd() {
    const next = Number(draftUsd.replace(/,/g, ""));
    if (!Number.isFinite(next) || next < 0) return;
    const ok = await confirm({
      title: "Update wallet balance?",
      descriptionRaw: t("Set your international wallet to {amount}?", {
        amount: next.toLocaleString(),
      }),
      confirmLabel: "Save",
    });
    if (!ok) return;
    await saveSimulated(next);
    setEditingUsd(false);
  }

  const mask = (value: string) => (hidden ? "••••••" : value);

  return {
    hidden,
    setHidden,
    simulated,
    mask,
    serviceBalance: props.serviceBalance,
    editingUsd,
    setEditingUsd,
    draftUsd,
    setDraftUsd,
    editPin,
    setEditPin,
    startEditUsd,
    commitEditUsd,
    refresh,
  };
}

function HomeMobile(props: HomeScreenProps) {
  const { firstName, cardLast4, cardHolder, hasCard, totalUsers, activeUsers, serviceBalance, accountBalance } =
    props;
  const otpGate = usePendingOtpGate();
  const state = useHomeState({
    accountBalance,
    simulatedAccountId: props.simulatedAccountId,
    serviceBalance,
    walletCurrency: props.walletCurrency,
    onPendingApproval: otpGate.tryOpen,
  });
  const { t } = useI18n();
  const greeting = t(greetingForHour(new Date().getHours()));

  return (
    <div className="trust-stagger-spectacle space-y-6 pb-3 max-lg:[&>*]:min-w-0">
      <GreetingBlock
        greeting={greeting}
        firstName={firstName}
        totalUsers={totalUsers}
        activeUsers={activeUsers}
      />

      <AtmCard
        hidden={state.hidden}
        onToggleHidden={() => state.setHidden((v) => !v)}
        serviceBalance={state.serviceBalance}
        serviceCurrency={props.serviceCurrency}
        last4={cardLast4}
        hasCard={hasCard}
        holder={cardHolder}
        mask={state.mask}
        variant="mobile"
      />

      <BalanceGrid
        hidden={state.hidden}
        serviceBalance={state.serviceBalance}
        serviceCurrency={props.serviceCurrency}
        walletCurrency={props.walletCurrency}
        simulated={state.simulated}
        onEdit={state.startEditUsd}
        editingUsd={state.editingUsd}
        draftUsd={state.draftUsd}
        setDraftUsd={state.setDraftUsd}
        onCommitEdit={state.commitEditUsd}
        onCancelEdit={() => {
          state.setEditingUsd(false);
          state.setEditPin("");
        }}
        editPin={state.editPin}
        setEditPin={state.setEditPin}
        mask={state.mask}
        layout="mobile"
      />

      <AddFundsCta />

      <LiveInsightPanel />

      <HomeRecentActivity />

      <OtpPendingBar waiting={otpGate.waiting} onOpenOtp={otpGate.reopen} />

      <QuickActions layout="mobile" />
      <HomeFeatureNav />
      <OtpDialog
        open={otpGate.open}
        approvalId={otpGate.otp?.id ?? null}
        expiresAt={otpGate.otp?.expiresAt ?? null}
        onClose={otpGate.close}
        onVerified={async () => {
          otpGate.clear();
          await state.refresh?.();
        }}
      />
    </div>
  );
}

function HomeDesktop(props: HomeScreenProps) {
  const { firstName, cardLast4, cardHolder, hasCard, totalUsers, activeUsers, serviceBalance, accountBalance } =
    props;
  const otpGate = usePendingOtpGate();
  const state = useHomeState({
    accountBalance,
    simulatedAccountId: props.simulatedAccountId,
    serviceBalance,
    walletCurrency: props.walletCurrency,
    onPendingApproval: otpGate.tryOpen,
  });
  const { t } = useI18n();
  const greeting = t(greetingForHour(new Date().getHours()));

  return (
    <div className="trust-stagger-spectacle space-y-6 lg:space-y-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between xl:gap-6">
        <GreetingBlock
          greeting={greeting}
          firstName={firstName}
          totalUsers={totalUsers}
          activeUsers={activeUsers}
          size="desktop"
        />
        {totalUsers != null && activeUsers != null ? (
          <StatsPanel totalUsers={totalUsers} activeUsers={activeUsers} />
        ) : null}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <AtmCard
            hidden={state.hidden}
            onToggleHidden={() => state.setHidden((v) => !v)}
            serviceBalance={state.serviceBalance}
            serviceCurrency={props.serviceCurrency}
            last4={cardLast4}
            hasCard={hasCard}
            holder={cardHolder}
            mask={state.mask}
            variant="desktop"
          />
        </div>
        <div className="space-y-4 lg:col-span-7">
          <BalanceGrid
            hidden={state.hidden}
            serviceBalance={state.serviceBalance}
            serviceCurrency={props.serviceCurrency}
            walletCurrency={props.walletCurrency}
            simulated={state.simulated}
            onEdit={state.startEditUsd}
        editingUsd={state.editingUsd}
        draftUsd={state.draftUsd}
        setDraftUsd={state.setDraftUsd}
        onCommitEdit={state.commitEditUsd}
        onCancelEdit={() => {
          state.setEditingUsd(false);
          state.setEditPin("");
        }}
        editPin={state.editPin}
        setEditPin={state.setEditPin}
            mask={state.mask}
            layout="desktop"
          />
          <AddFundsCta className="max-w-md" />
          <LiveInsightPanel />
        </div>
      </div>

      <HomeRecentActivity />

      <OtpPendingBar waiting={otpGate.waiting} onOpenOtp={otpGate.reopen} />

      <QuickActions layout="desktop" />
      <OtpDialog
        open={otpGate.open}
        approvalId={otpGate.otp?.id ?? null}
        expiresAt={otpGate.otp?.expiresAt ?? null}
        onClose={otpGate.close}
        onVerified={async () => {
          otpGate.clear();
          await state.refresh?.();
        }}
      />
    </div>
  );
}

function GreetingBlock({
  greeting,
  firstName,
  totalUsers,
  activeUsers,
  size = "mobile",
}: {
  greeting: string;
  firstName: string;
  totalUsers?: number;
  activeUsers?: number;
  size?: "mobile" | "desktop";
}) {
  const { t } = useI18n();
  return (
    <section>
      <h1 className={cn(size === "desktop" ? "trust-display text-xl" : "trust-hero-display")}>
        {greeting}, {firstName} 👋
      </h1>
      {size === "mobile" && totalUsers != null && activeUsers != null ? (
        <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1 text-[10px] font-bold uppercase tracking-wide text-trust-muted">
          <LiveStat label={t("{count} users", { count: totalUsers.toLocaleString() })} />
          <LiveStat label={t("{count} active", { count: activeUsers.toLocaleString() })} />
        </div>
      ) : null}
    </section>
  );
}

function StatsPanel({
  totalUsers,
  activeUsers,
}: {
  totalUsers: number;
  activeUsers: number;
}) {
  const { t } = useI18n();
  return (
    <div className="trust-card trust-card-elevated trust-card-lift trust-card-spectacle grid w-full min-w-0 grid-cols-2 gap-4 p-4 sm:min-w-[280px] lg:w-auto">
      <div>
        <p className="trust-label">{t("Network")}</p>
        <p className="trust-balance text-trust-primary trust-money lg:text-xl">
          <AnimatedBalance value={totalUsers} format={(n) => Math.round(n).toLocaleString()} />
        </p>
        <p className="trust-caption">{t("Registered users")}</p>
      </div>
      <div>
        <p className="trust-label">{t("Active now")}</p>
        <p className="trust-balance trust-money text-emerald-600 lg:text-xl">
          <AnimatedBalance value={activeUsers} format={(n) => Math.round(n).toLocaleString()} />
        </p>
        <p className="trust-caption">{t("Active accounts")}</p>
      </div>
    </div>
  );
}

function LiveStat({ label }: { label: string }) {
  return (
    <span className="flex items-center gap-1">
      <span className="h-1.5 w-1.5 animate-trust-live-pulse rounded-full bg-emerald-500" />
      {label}
    </span>
  );
}

function BalanceGrid({
  hidden,
  serviceBalance,
  serviceCurrency,
  walletCurrency,
  simulated,
  onEdit,
  onCommitEdit,
  onCancelEdit,
  editingUsd,
  draftUsd,
  setDraftUsd,
  editPin,
  setEditPin,
  mask,
  layout,
}: {
  hidden: boolean;
  serviceBalance: number;
  serviceCurrency: string;
  walletCurrency: string;
  simulated: number;
  onEdit: () => void;
  onCommitEdit: () => void;
  onCancelEdit: () => void;
  editingUsd: boolean;
  draftUsd: string;
  setDraftUsd: (v: string) => void;
  editPin: string;
  setEditPin: (v: string) => void;
  mask: (s: string) => string;
  layout: "mobile" | "desktop";
}) {
  const { t } = useI18n();
  const serviceDisplay = useDisplayAmount(serviceBalance, serviceCurrency);
  const showWallet = Boolean(walletCurrency);
  const walletDisplay = useDisplayAmount(simulated, walletCurrency);
  return (
    <div
      className={cn(
        "grid min-w-0 gap-3 sm:gap-4",
        showWallet ? "grid-cols-1 min-[380px]:grid-cols-2" : "grid-cols-1",
      )}
    >
      <MiniBalance
        title="Service Balance"
        hint={
          serviceDisplay.isConverted
            ? t("Shown in {display} · ledger {ledger}", {
                display: serviceDisplay.currency,
                ledger: serviceDisplay.ledgerCurrency,
              })
            : "Transfers, SMS, etc."
        }
        value={
          hidden ? (
            mask(formatMoney(serviceDisplay.amount, serviceDisplay.currency))
          ) : (
            <AnimatedBalance
              value={serviceDisplay.amount}
              format={(n) => mask(formatMoney(n, serviceDisplay.currency))}
              className="inline"
            />
          )
        }
        large={layout === "desktop"}
      />
      {showWallet && walletDisplay.ready ? (
      <div className={cn("trust-card trust-card-elevated trust-card-lift", layout === "desktop" ? "p-5" : "p-3.5")}>
        <BalanceHeader
          title="Account Balance"
          action={
            !editingUsd ? (
              <button
                type="button"
                onClick={onEdit}
                className="cursor-pointer text-[10px] font-bold text-trust-primary lg:text-xs"
              >
                {t("Edit")}
              </button>
            ) : null
          }
        />
        {editingUsd ? (
          <div className="mt-2 space-y-2">
            <input
              type="number"
              min={0}
              value={draftUsd}
              onChange={(e) => setDraftUsd(e.target.value)}
              className="w-full rounded-[8px] border border-[color:var(--trust-border-strong)] bg-trust-chrome px-3 py-2 text-sm text-foreground outline-none focus:border-trust-primary focus:ring-2 focus:ring-trust-primary/20"
              aria-label={t("International wallet balance")}
            />
            <input
              type="password"
              inputMode="numeric"
              autoComplete="off"
              maxLength={4}
              value={editPin}
              onChange={(e) => setEditPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
              placeholder={t("Transfer PIN (4 digits)")}
              className="w-full rounded-[8px] border border-[color:var(--trust-border-strong)] bg-trust-chrome px-3 py-2 text-sm text-foreground outline-none focus:border-trust-primary focus:ring-2 focus:ring-trust-primary/20"
              aria-label={t("Transfer PIN (4 digits)")}
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onCommitEdit}
                className="trust-btn trust-btn-primary flex-1 py-2 text-xs font-bold text-white bg-trust-primary"
              >
                {t("Save")}
              </button>
              <button
                type="button"
                onClick={onCancelEdit}
                className="trust-btn flex-1 border border-[color:var(--trust-border)] bg-trust-chrome py-2 text-xs font-semibold text-foreground"
              >
                {t("Cancel")}
              </button>
            </div>
          </div>
        ) : (
          <>
            <p
              className={cn(
                "trust-money mt-1 font-semibold text-foreground",
                layout === "desktop" ? "trust-balance text-xl" : "text-base",
              )}
            >
              {hidden ? (
                mask(formatMoney(walletDisplay.amount, walletDisplay.currency))
              ) : (
                <AnimatedBalance
                  value={walletDisplay.amount}
                  format={(n) => mask(formatMoney(n, walletDisplay.currency))}
                  className="inline"
                />
              )}
            </p>
            <p className="trust-caption mt-1">{t("International wallet")}</p>
          </>
        )}
      </div>
      ) : null}
    </div>
  );
}

function MiniBalance({
  title,
  hint,
  value,
  action,
  large,
}: {
  title: string;
  hint: string;
  value: React.ReactNode;
  action?: React.ReactNode;
  large?: boolean;
}) {
  const { t } = useI18n();
  return (
    <div
      className={cn(
        "trust-card trust-card-elevated trust-card-lift trust-card-spectacle",
        large ? "p-5" : "p-3.5",
      )}
    >
      <BalanceHeader title={title} action={action} />
      <p
        className={cn(
          "trust-money mt-1 font-semibold text-foreground",
          large ? "trust-balance text-xl" : "text-base",
        )}
      >
        {value}
      </p>
      <p className="trust-caption mt-1">{t(hint)}</p>
    </div>
  );
}

function BalanceHeader({ title, action }: { title: string; action?: React.ReactNode }) {
  const { t } = useI18n();
  return (
    <div className="flex items-center justify-between gap-1">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-trust-muted">{t(title)}</p>
      {action}
    </div>
  );
}

function AddFundsCta({ className }: { className?: string }) {
  return (
    <Link
      href="/dashboard/deposit"
      data-tour="home-add-funds"
      className={cn(
        "trust-btn trust-btn-primary trust-cta-shimmer trust-cta-spectacle flex w-full items-center justify-center gap-2 bg-trust-primary py-3.5 text-sm font-semibold text-white",
        className,
      )}
    >
      <Plus className="h-5 w-5" strokeWidth={2.25} />
      Add Funds
    </Link>
  );
}

function QuickActions({ layout }: { layout: "mobile" | "desktop" }) {
  const { t } = useI18n();
  const actions = [
    {
      href: "/dashboard/send",
      label: "Send Money",
      icon: Send,
      color: "bg-blue-100 text-blue-600 dark:bg-blue-500/15 dark:text-blue-300",
    },
    {
      href: "/dashboard/deposit",
      label: "Add Funds",
      icon: Plus,
      color: "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300",
    },
    {
      href: "/dashboard/referrals",
      label: "Refer & Earn",
      icon: Gift,
      color: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
    },
    {
      href: "/dashboard/cards",
      label: "Fund Wallet",
      icon: CreditCard,
      color: "bg-violet-100 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300",
    },
    {
      href: "/dashboard/statement",
      label: "Bank Account",
      icon: Building2,
      color: "bg-sky-100 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300",
    },
    {
      href: "/dashboard/support",
      label: "Support",
      icon: MessageSquare,
      color: "bg-purple-100 text-purple-600 dark:bg-purple-500/15 dark:text-purple-300",
    },
    {
      href: "/dashboard/notifications",
      label: "Alerts",
      icon: Mail,
      color: "bg-orange-100 text-orange-600 dark:bg-orange-500/15 dark:text-orange-300",
    },
    {
      href: "/dashboard/transactions",
      label: "History",
      icon: Clock,
      color: "bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300",
    },
    {
      href: "/dashboard/transactions",
      label: "Statement",
      icon: FileText,
      color: "bg-neutral-100 text-neutral-700 dark:bg-white/10 dark:text-neutral-200",
    },
  ];

  return (
    <section data-tour="quick-actions">
      <QuickActionsHeader layout={layout} t={t} />
      <ActionGrid actions={actions} layout={layout} t={t} />
    </section>
  );
}

function QuickActionsHeader({
  layout,
  t,
}: {
  layout: "mobile" | "desktop";
  t: (key: string) => string;
}) {
  return (
    <div className={cn("mb-3 pt-1 lg:mb-4", layout === "desktop" && "flex items-center justify-between")}>
      <h2 className="trust-section-title">{t("Quick Actions")}</h2>
    </div>
  );
}

function ActionGrid({
  actions,
  layout,
  t,
}: {
  actions: {
    href: string;
    label: string;
    icon: typeof Send;
    color: string;
  }[];
  layout: "mobile" | "desktop";
  t: (key: string) => string;
}) {
  return (
    <div
      className={cn(
        "trust-stagger-tiles trust-stagger-spectacle-tiles grid gap-2 sm:gap-3",
        layout === "desktop"
          ? "grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5"
          : "grid-cols-2 min-[380px]:grid-cols-4",
      )}
    >
      {actions.map((a) => {
        const Icon = a.icon;
        return (
          <Link
            key={a.label}
            href={a.href}
            className={cn(
              "trust-action-tile trust-action-tile--spectacle flex flex-col items-center gap-2 text-center",
              layout === "desktop" ? "px-3 py-5" : "px-1.5 py-3.5",
            )}
          >
            <span
              className={cn(
                "trust-action-tile__icon flex items-center justify-center rounded-[8px]",
                a.color,
                layout === "desktop" ? "h-12 w-12" : "h-11 w-11",
              )}
            >
              <Icon
                className={cn(
                  "trust-action-tile__icon-glyph",
                  layout === "desktop" ? "h-6 w-6" : "h-5 w-5",
                )}
              />
            </span>
            <span
              className={cn(
                "trust-action-tile__label font-semibold leading-tight text-foreground",
                layout === "desktop" ? "text-xs" : "text-[10px] sm:text-[11px]",
              )}
            >
              {t(a.label)}
            </span>
          </Link>
        );
      })}
    </div>
  );
}
