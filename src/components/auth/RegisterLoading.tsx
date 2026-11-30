"use client";

import { useI18n } from "@/i18n/provider";

export function RegisterLoading() {
  const { t } = useI18n();
  return <p className="trust-caption text-center">{t("Loading…")}</p>;
}