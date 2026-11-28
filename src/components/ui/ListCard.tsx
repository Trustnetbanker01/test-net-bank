import { cn } from "@/lib/cn";

export function ListCard({
  children,
  className,
  highlight,
}: {
  children: React.ReactNode;
  className?: string;
  highlight?: boolean;
}) {
  return (
    <li
      className={cn(
        "trust-card trust-card-elevated p-4 text-sm transition-colors",
        highlight && "ring-1 ring-trust-primary/25",
        className,
      )}
    >
      {children}
    </li>
  );
}