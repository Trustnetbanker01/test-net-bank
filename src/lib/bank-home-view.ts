import type { BankState, BankUser } from "@/lib/bank";
import { homeServiceCurrency, homeWalletCurrency } from "@/lib/home-currency";

export type BankHomeView = {
  firstName: string;
  serviceBalance: number;
  serviceCurrency: string;
  accountBalance: number;
  walletCurrency: string;
  cardLast4: string;
  hasCard: boolean;
  cardHolder: string;
  simulatedAccountId: string;
  profilePicUrl?: string | null;
};

export function bankHomeView(state: BankState, user: BankUser): BankHomeView {
  const serviceCurrency = homeServiceCurrency(user);
  const walletCurrency = homeWalletCurrency(user);
  const card =
    state.cards.find((item) => item.userId === user.id && item.primary) ??
    state.cards.find((item) => item.userId === user.id);
  const first = user.name.trim().split(/\s+/)[0] ?? user.name;

  return {
    firstName: first,
    serviceBalance: user.balances[serviceCurrency] ?? 0,
    serviceCurrency,
    accountBalance: user.balances[walletCurrency] ?? 0,
    walletCurrency,
    cardLast4: card?.last4 ?? "0000",
    hasCard: Boolean(card),
    cardHolder: user.name.trim().toUpperCase(),
    simulatedAccountId: user.id,
    profilePicUrl: user.hasPhoto && user.photo ? user.photo : null,
  };
}