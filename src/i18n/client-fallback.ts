import type { LocaleId } from "@/i18n/locales";
import type { I18nValue } from "@/i18n/provider-types";

function passthrough(text: string, vars?: Record<string, string | number>) {
  let value = text;
  if (vars) {
    for (const [key, replacement] of Object.entries(vars)) {
      value = value.replaceAll(`{${key}}`, String(replacement));
    }
  }
  return value;
}

/** Used when I18nProvider is not in the tree (e.g. server render before hydration). */
export const SSR_I18N_FALLBACK: I18nValue = {
  locale: "en" as LocaleId,
  setLocale: () => {},
  displayCurrency: "USD",
  setDisplayCurrency: () => {},
  t: passthrough,
};