export type BillProvider = {
  category: string;
  provider: string;
};

/** Demo billers — layout reference (not tied to one country). */
export const GLOBAL_BILL_PROVIDERS: BillProvider[] = [
  { category: "Utilities", provider: "Electric & water" },
  { category: "Mobile & prepaid", provider: "Mobile carrier" },
  { category: "Internet & TV", provider: "Broadband & streaming" },
  { category: "Insurance & government", provider: "Insurance or tax" },
];

export function billProvidersForCurrency(_currency: string): BillProvider[] {
  return GLOBAL_BILL_PROVIDERS;
}