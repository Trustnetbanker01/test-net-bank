import { pickServiceAccount, pickSimulatedAccount } from "@/lib/accounts";
import type { DeskSnapshot } from "@/lib/desk-types";

export type DeskHomeView = {
  firstName: string;
  serviceBalance: number;
  serviceCurrency: string;
  accountBalance: number;
  walletCurrency: string;
  cardLast4: string;
  hasCard: boolean;
  cardHolder: string;
  simulatedAccountId: string;
};

/** Client-facing home fields — only values present on the desk snapshot. */
export function deskHomeView(desk: DeskSnapshot): DeskHomeView | null {
  const service = pickServiceAccount(desk.accounts);
  if (!service) return null;
  const wallet = pickSimulatedAccount(desk.accounts);
  const first = desk.user.fullName.split(" ")[0] ?? desk.user.username;

  return {
    firstName: first,
    serviceBalance: service.balance,
    serviceCurrency: service.currency,
    accountBalance: wallet?.balance ?? 0,
    walletCurrency: wallet?.currency ?? "",
    cardLast4: desk.card?.last4 ?? "",
    hasCard: Boolean(desk.card),
    cardHolder: desk.user.fullName.trim().toUpperCase(),
    simulatedAccountId: wallet?.id ?? "",
  };
}