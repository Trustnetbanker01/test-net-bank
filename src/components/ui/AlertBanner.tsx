"use client";

import { useI18n } from "@/i18n/provider";
import { cn } from "@/lib/cn";

export function AlertBanner({
  variant,
  children,
  className,
}: {
  variant: "success" | "error" | "info" | "warning";
  children: React.ReactNode;
  className?: string;
}) {
  const { t } = useI18n();
  const body = typeof children === "string" ? t(children) : children;

  return (
    <p
      role={variant === "error" ? "alert" : "status"}
      className={cn(
        "rounded-[8px] px-3 py-2 text-sm",
        variant === "success" &&
          "bg-emerald-500/12 text-emerald-800 dark:text-emerald-200",
        variant === "error" && "bg-red-500/12 text-red-800 dark:text-red-200",
        variant === "info" && "bg-trust-primary/10 text-trust-primary",
        variant === "warning" &&
          "bg-amber-500/12 text-amber-900 dark:text-amber-100",
        className,
      )}
    >
      {body}
    </p>
  );
}