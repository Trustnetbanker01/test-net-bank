import type { BankState, BankUser, MoneyCode } from "@/lib/bank";
import { isMoneyCode } from "@/lib/currencies";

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

function serviceCurrencyFor(user: BankUser): MoneyCode {
  if (user.balances.NGN !== undefined) return "NGN";
  return user.displayCurrency && isMoneyCode(user.displayCurrency) ? user.displayCurrency : "USD";
}

export function bankHomeView(state: BankState, user: BankUser): BankHomeView {
  const serviceCurrency = serviceCurrencyFor(user);
  const walletCurrency =
    user.displayCurrency && isMoneyCode(user.displayCurrency) ? user.displayCurrency : "USD";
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