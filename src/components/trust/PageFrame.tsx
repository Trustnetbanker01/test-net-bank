"use client";

import { cn } from "@/lib/cn";
import { useI18n } from "@/i18n/provider";
import { PageWayfinder } from "@/components/trust/PageWayfinder";

export function PageFrame({
  title,
  subtitle,
  subtitleVars,
  children,
  wide,
  columns,
  flush,
  suppressMobileTitle = true,
}: {
  /** English catalog key */
  title: string;
  subtitle?: string;
  subtitleVars?: Record<string, string | number>;
  children: React.ReactNode;
  wide?: boolean;
  columns?: boolean;
  flush?: boolean;
  /** Shell already shows the page title (mobile/tablet). */
  suppressMobileTitle?: boolean;
}) {
  const { t } = useI18n();
  const heading = t(title);
  const sub = subtitle ? t(subtitle, subtitleVars) : undefined;

  return (
    <div className="min-w-0 max-w-full space-y-4 sm:space-y-5 lg:space-y-6">
      <PageWayfinder />
      <header
        className={cn(
          "animate-trust-fade-in lg:hidden",
          suppressMobileTitle && "sr-only",
        )}
      >
        <h1 className="trust-page-title text-balance">{heading}</h1>
        {!suppressMobileTitle && sub && (
          <p className="trust-caption mt-1 text-pretty leading-relaxed [overflow-wrap:anywhere]">
            {sub}
          </p>
        )}
      </header>

      {sub && (
        <p
          className={cn(
            "trust-caption max-w-3xl text-pretty leading-relaxed [overflow-wrap:anywhere]",
            suppressMobileTitle ? "hidden lg:block" : "mt-0 hidden lg:block",
          )}
        >
          {sub}
        </p>
      )}

      {sub && suppressMobileTitle && (
        <p className="trust-caption text-pretty leading-relaxed lg:hidden [overflow-wrap:anywhere]">
          {sub}
        </p>
      )}

      {flush ? (
        children
      ) : (
        <div
          className={cn(
            "trust-card trust-card-elevated min-w-0 w-full max-w-full overflow-x-clip p-[clamp(0.75rem,3vw,1.5rem)] sm:p-5 md:p-6",
            wide ? "w-full lg:p-8 xl:max-w-none" : "w-full lg:max-w-4xl xl:max-w-5xl 2xl:max-w-6xl",
            columns && "lg:max-w-none",
          )}
        >
          {columns ? (
            <div
              className={cn(
                "trust-page-columns",
                "grid grid-cols-1 items-stretch gap-6",
                "sm:gap-7",
                "md:grid-cols-2 md:items-start md:gap-x-6 md:gap-y-4",
                "lg:gap-x-8",
                "xl:grid-cols-[minmax(0,1.05fr)_minmax(0,26rem)] xl:gap-x-10",
                "2xl:grid-cols-[minmax(0,1.1fr)_minmax(0,28rem)] 2xl:gap-x-12",
              )}
            >
              {children}
            </div>
          ) : (
            children
          )}
        </div>
      )}
    </div>
  );
}