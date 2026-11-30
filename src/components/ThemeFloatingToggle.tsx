"use client";

import { DisplayCurrencyToggle } from "@/components/DisplayCurrencyToggle";
import { LanguageSelect } from "@/components/LanguageSelect";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useI18n } from "@/i18n/provider";

export function ThemeFloatingToggle() {
  const { t } = useI18n();
  return (
    <div className="theme-floating-cluster" role="group" aria-label={t("Display preferences")}>
      <DisplayCurrencyToggle density="compact" />
      <LanguageSelect />
      <ThemeToggle size="md" />
    </div>
  );
}