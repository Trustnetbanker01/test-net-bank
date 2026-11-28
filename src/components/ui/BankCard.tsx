import { cn } from "@/lib/cn";

type BankCardProps = {
  children: React.ReactNode;
  className?: string;
  title?: string;
  subtitle?: string;
  titleClassName?: string;
};

export function BankCard({
  children,
  className,
  title,
  subtitle,
  titleClassName,
}: BankCardProps) {
  return (
    <div className={cn("trust-card trust-card-elevated min-w-0 overflow-x-clip p-5 sm:p-6", className)}>
      {(title || subtitle) && (
        <header className={cn("mb-4 text-center", titleClassName)}>
          {title && (
            <h2 className="trust-section-title">{title}</h2>
          )}
          {subtitle && (
            <p className="trust-caption mt-1">{subtitle}</p>
          )}
        </header>
      )}
      {children}
    </div>
  );
}