import type { LocaleId } from "@/i18n/locales";

export type I18nValue = {
  locale: LocaleId;
  setLocale: (locale: LocaleId) => void;
  displayCurrency: string;
  setDisplayCurrency: (code: string) => void;
  t: (text: string, vars?: Record<string, string | number>) => string;
};