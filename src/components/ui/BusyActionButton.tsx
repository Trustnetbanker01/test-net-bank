"use client";

import { BusyButton } from "@/components/busy-button";
import { cn } from "@/lib/cn";
import { useI18n } from "@/i18n/provider";

type BusyActionButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  busy?: boolean;
  variant?: "primary" | "secondary";
  fullWidth?: boolean;
};

const variantClass = {
  primary: "trust-btn trust-btn-primary bg-trust-primary text-white font-semibold",
  secondary:
    "trust-btn bg-trust-chrome text-trust-primary border-[color:var(--trust-border-strong)] font-semibold",
};

/** Submit control: keeps label visible while busy (spinner prepended, Blackworld-style). */
export function BusyActionButton({
  busy = false,
  className,
  children,
  variant = "primary",
  fullWidth = true,
  type = "submit",
  ...props
}: BusyActionButtonProps) {
  const { t } = useI18n();
  const label = typeof children === "string" ? t(children) : children;

  return (
    <BusyButton
      type={type}
      busy={busy}
      className={cn(
        "mt-3 inline-flex min-h-11 items-center justify-center gap-2 px-4 py-2.5 text-sm",
        variantClass[variant],
        fullWidth && "w-full",
        className,
      )}
      {...props}
    >
      {label}
    </BusyButton>
  );
}