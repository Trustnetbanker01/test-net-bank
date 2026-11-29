"use client";

import Link from "next/link";
import { useI18n } from "@/i18n/provider";
import { cn } from "@/lib/cn";

function TextChild({ children }: { children: string }) {
  const { t } = useI18n();
  return <>{t(children)}</>;
}

type Variant = "primary" | "secondary" | "danger" | "ghost";

const styles: Record<Variant, string> = {
  primary:
    "trust-btn-primary bg-trust-primary text-white hover:bg-trust-primary-hover font-semibold border-transparent",
  secondary:
    "bg-trust-chrome text-trust-primary border-[color:var(--trust-border-strong)] hover:bg-trust-chrome-muted font-semibold",
  danger:
    "bg-red-600 text-white hover:bg-red-700 font-semibold border-transparent",
  ghost:
    "bg-transparent text-trust-primary border-transparent hover:bg-trust-primary/10",
};

const base =
  "trust-btn inline-flex items-center justify-center gap-2 border px-4 py-2.5 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-trust-primary";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  fullWidth?: boolean;
  busy?: boolean;
};

export function ButtonSpinner({ className }: { className?: string }) {
  return <span className={cn("btn-spin", className)} aria-hidden />;
}

export function Button({
  className,
  variant = "primary",
  fullWidth = true,
  busy = false,
  children,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        base,
        styles[variant],
        fullWidth && "w-full",
        "mt-3",
        busy && "cursor-wait",
        className,
      )}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      {...props}
    >
      {busy ? <ButtonSpinner /> : null}
      {typeof children === "string" ? <TextChild>{children}</TextChild> : children}
    </button>
  );
}

type ButtonLinkProps = {
  href: string;
  children: React.ReactNode;
  variant?: Variant;
  className?: string;
};

export function ButtonLink({
  href,
  children,
  variant = "secondary",
  className,
}: ButtonLinkProps) {
  return (
    <Link
      href={href}
      className={cn(
        base,
        styles[variant],
        "w-full mt-3",
        className,
      )}
    >
      {children}
    </Link>
  );
}