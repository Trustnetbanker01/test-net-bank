import { statusLabel } from "@/lib/format";
import { cn } from "@/lib/cn";

const variants = {
  SUCCESSFUL:
    "bg-emerald-500/12 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  PENDING:
    "bg-amber-500/12 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  FAILED: "bg-red-500/12 text-red-700 dark:bg-red-500/15 dark:text-red-300",
  REQUESTED:
    "bg-sky-500/12 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300",
  APPROVED:
    "bg-emerald-500/12 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  REJECTED: "bg-red-500/12 text-red-700 dark:bg-red-500/15 dark:text-red-300",
  DISBURSED:
    "bg-violet-500/12 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300",
  ACTIVE:
    "bg-emerald-500/12 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  INACTIVE: "bg-zinc-500/12 text-zinc-600 dark:bg-zinc-500/15 dark:text-zinc-300",
  ADMIN:
    "bg-violet-500/12 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300",
  CUSTOMER:
    "bg-sky-500/12 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300",
} as const;

export function StatusChip({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  const key = status in variants ? (status as keyof typeof variants) : "PENDING";
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide",
        variants[key],
        className,
      )}
    >
      {statusLabel(status)}
    </span>
  );
}