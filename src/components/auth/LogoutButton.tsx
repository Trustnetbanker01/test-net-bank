"use client";

import { useState } from "react";
import { LogOut } from "lucide-react";
import { useConfirm } from "@/components/ui/ConfirmProvider";
import { useSession } from "@/components/session";
import { useI18n } from "@/i18n/provider";
import { ButtonSpinner } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

export function LogoutButton({
  variant = "menu",
  className,
  onDone,
}: {
  variant?: "menu" | "compact" | "full" | "toolbar";
  className?: string;
  onDone?: () => void;
}) {
  const { signOut } = useSession();
  const { t } = useI18n();
  const confirm = useConfirm();
  const [loading, setLoading] = useState(false);

  async function requestLogout() {
    const ok = await confirm({
      title: t("Sign out?"),
      description: t("You will need to sign in again to access your account."),
      confirmLabel: t("Sign out"),
    });
    if (!ok) return;
    setLoading(true);
    try {
      onDone?.();
      signOut();
    } finally {
      setLoading(false);
    }
  }

  const label = t("Sign out");

  if (variant === "compact") {
    return (
      <button
        type="button"
        onClick={() => void requestLogout()}
        disabled={loading}
        aria-busy={loading}
        aria-label={label}
        className={cn(
          "trust-logout-icon trust-icon-btn flex size-11 shrink-0 items-center justify-center rounded-[8px] text-trust-muted hover:text-foreground",
          className,
        )}
      >
        {loading ? <ButtonSpinner /> : <LogOut className="h-4 w-4" aria-hidden />}
      </button>
    );
  }

  if (variant === "toolbar") {
    return (
      <button
        type="button"
        onClick={() => void requestLogout()}
        disabled={loading}
        aria-busy={loading}
        aria-label={label}
        className={cn(
          "trust-logout-toolbar trust-btn inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 border border-[color:var(--trust-border-strong)] bg-trust-chrome px-2.5 text-sm font-semibold text-trust-muted hover:bg-trust-chrome-muted hover:text-foreground sm:px-3",
          className,
        )}
      >
        {loading ? <ButtonSpinner /> : <LogOut className="h-4 w-4 shrink-0" aria-hidden />}
        <span className="hidden min-[360px]:inline">{label}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => void requestLogout()}
      disabled={loading}
      aria-busy={loading}
      className={cn(
        variant === "full"
          ? "trust-btn trust-logout-full flex min-h-11 w-full max-w-full min-w-0 items-center justify-center gap-2 border border-[color:var(--trust-border-strong)] bg-trust-chrome px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-trust-chrome-muted"
          : "trust-logout-menu flex min-h-11 w-full max-w-full min-w-0 items-center gap-2 rounded-[8px] px-3 py-2.5 text-sm font-semibold text-trust-muted transition hover:bg-trust-surface hover:text-foreground",
        className,
      )}
    >
      {loading ? <ButtonSpinner /> : <LogOut className="h-4 w-4 shrink-0" aria-hidden />}
      <span className="min-w-0 truncate text-center sm:text-left">{label}</span>
    </button>
  );
}