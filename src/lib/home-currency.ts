import type { BankUser, MoneyCode } from "@/lib/bank";
import { isMoneyCode } from "@/lib/currencies";

/** Home / service ledger currency — user display currency from the header, then USD. */
export function homeServiceCurrency(user: BankUser): MoneyCode {
  if (user.displayCurrency && isMoneyCode(user.displayCurrency)) {
    return user.displayCurrency;
  }
  return "USD";
}

export function homeWalletCurrency(user: BankUser): MoneyCode {
  if (user.displayCurrency && isMoneyCode(user.displayCurrency)) {
    return user.displayCurrency;
  }
  return "USD";
}