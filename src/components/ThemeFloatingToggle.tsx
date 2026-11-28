"use client";

import { DisplayCurrencyToggle } from "@/components/DisplayCurrencyToggle";
import { LanguageSelect } from "@/components/LanguageSelect";
import { ThemeToggle } from "@/components/ThemeToggle";

export function ThemeFloatingToggle() {
  return (
    <div className="theme-floating-cluster" role="group" aria-label="Display preferences">
      <DisplayCurrencyToggle density="compact" />
      <LanguageSelect />
      <ThemeToggle size="md" />
    </div>
  );
}