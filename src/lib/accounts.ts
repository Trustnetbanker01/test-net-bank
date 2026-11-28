/** Account roles used across the app (currency-agnostic). */
export const ACCOUNT_TYPES = {
  SERVICE: "SERVICE",
  SIMULATED: "SIMULATED",
} as const;

export const DEFAULT_HOME_CURRENCY = "USD";
export const DEFAULT_WALLET_CURRENCY = "USD";

export type AccountRow = {
  id?: string;
  balance: number;
  currency: string;
  type: string;
};

export function pickServiceAccount<T extends AccountRow>(accounts: T[]): T | undefined {
  return (
    accounts.find((a) => a.type === ACCOUNT_TYPES.SERVICE) ??
    accounts.find((a) => a.type !== ACCOUNT_TYPES.SIMULATED) ??
    accounts[0]
  );
}

export function pickSimulatedAccount<T extends AccountRow>(accounts: T[]): T | undefined {
  return (
    accounts.find((a) => a.type === ACCOUNT_TYPES.SIMULATED) ??
    accounts.find((a) => a.currency === DEFAULT_WALLET_CURRENCY && a.type !== ACCOUNT_TYPES.SERVICE) ??
    accounts.find((a) => a.id !== pickServiceAccount(accounts)?.id) ??
    accounts[1]
  );
}

/** Account to debit for a transfer in the given ISO currency (service first, then wallet). */
export function pickDebitAccountForCurrency<T extends AccountRow>(
  accounts: T[],
  currency: string,
): T | undefined {
  const code = currency.toUpperCase();
  const service = pickServiceAccount(accounts);
  const wallet = pickSimulatedAccount(accounts);
  if (service?.currency === code) return service;
  if (wallet?.currency === code) return wallet;
  return accounts.find((a) => a.currency === code);
}