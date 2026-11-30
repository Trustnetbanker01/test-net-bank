"use client";

import {
  DEFAULT_ADMIN_EMAIL_LABEL,
  DEFAULT_ADMIN_INITIAL_PASSWORD,
} from "@/lib/default-admin";
import { useI18n } from "@/i18n/provider";

export function DefaultAdminHint() {
  const { t } = useI18n();
  return (
    <aside
      className="auth-default-admin mb-4 rounded-[var(--trust-radius-card)] border border-[color:var(--trust-border)] bg-trust-chrome-muted/60 p-3 text-left sm:p-4"
      aria-label={t("Default administrator")}
    >
      <p className="trust-label">{t("Default administrator")}</p>
      <p className="trust-caption mt-1 text-pretty leading-relaxed">
        {t("Initial sign-in (change password in settings after your first login)")}
      </p>
      <dl className="mt-2 space-y-1 text-sm">
        <div className="flex flex-wrap gap-x-2 gap-y-0.5">
          <dt className="font-semibold text-trust-muted">{t("Email")}</dt>
          <dd className="font-mono text-[0.8125rem] text-foreground">{DEFAULT_ADMIN_EMAIL_LABEL}</dd>
        </div>
        <div className="flex flex-wrap gap-x-2 gap-y-0.5">
          <dt className="font-semibold text-trust-muted">{t("Default password")}</dt>
          <dd className="font-mono text-[0.8125rem] text-foreground">{DEFAULT_ADMIN_INITIAL_PASSWORD}</dd>
        </div>
      </dl>
    </aside>
  );
}