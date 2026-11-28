"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

/** Push / notification preference row — stacks on narrow viewports, aligns on sm+. */
export function SettingsToggleRow({
  title,
  detail,
  pressed,
  busy,
  disabled,
  onLabel,
  offLabel,
  onToggle,
  footer,
}: {
  title: ReactNode;
  detail: ReactNode;
  pressed: boolean;
  busy?: boolean;
  disabled?: boolean;
  onLabel: string;
  offLabel: string;
  onToggle: () => void;
  footer?: ReactNode;
}) {
  return (
    <div
      className={cn(
        "grid min-w-0 max-w-full grid-cols-1 gap-3 rounded-[8px] border border-[color:var(--trust-border)]",
        "bg-trust-chrome p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-4",
      )}
    >
      <div className="min-w-0">
        <p className="text-sm font-semibold text-foreground text-pretty [overflow-wrap:anywhere]">{title}</p>
        <p className="trust-caption mt-1 text-pretty leading-relaxed [overflow-wrap:anywhere]">{detail}</p>
        {footer}
      </div>
      <Button
        type="button"
        variant="secondary"
        fullWidth={false}
        className="mt-0 w-full min-w-[5.25rem] justify-self-stretch sm:w-auto sm:justify-self-end"
        disabled={disabled || busy}
        aria-pressed={pressed}
        onClick={onToggle}
      >
        {busy ? "…" : pressed ? onLabel : offLabel}
      </Button>
    </div>
  );
}