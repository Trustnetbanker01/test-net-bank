export const MAX_VIRTUAL_CARDS = 5;

export const CARD_BRANDS = ["VISA", "MASTERCARD"] as const;
export type CardBrand = (typeof CARD_BRANDS)[number];

export function randomCardLast4(): string {
  return String(Math.floor(1000 + Math.random() * 9000));
}

/** `MM/YY` expiry defaulting ~3 years ahead */
export function cardExpiryYearsFromNow(years = 3): string {
  const d = new Date();
  d.setFullYear(d.getFullYear() + years);
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yy = String(d.getFullYear()).slice(-2);
  return `${mm}/${yy}`;
}