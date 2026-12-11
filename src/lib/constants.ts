export const BRAND = {
  name: "TrustNet",
  tagline: "BANK",
  primary: "#1d4ed8",
  primaryDark: "#1e40af",
  navy: "#0a192f",
  surface: "#f9fafb",
  card: "#ffffff",
} as const;

import { findCurrency } from "./currencies";

export { CURRENCIES, currencyLabel, findCurrency } from "./currencies";

export function currencySymbol(code: string): string {
  return findCurrency(code)?.symbol ?? code;
}

export function generateAccountNumber(): string {
  return String(
    Math.floor(10_000_000_000 + Math.random() * 89_999_999_999),
  ).slice(0, 10);
}

export function generateTransferId(): string {
  return `TN${Math.floor(Math.random() * 1_000_000_000)}`;
}

export function greetingForHour(hour: number) {
  if (hour < 12) return "Good Morning";
  if (hour < 17) return "Good Afternoon";
  return "Good Evening";
}

/** Public site. Mail links and canonical URLs use this when no host override is set. */
export const PUBLIC_SITE_URL = "https://trustnetbank.uk";

/** Public site / help-desk contact (mailto links, support page). */
export const SUPPORT_EMAIL = "Trustnetbanker01@gmail.com";
