import type { BankState, BankUser, MoneyCode } from "@/lib/bank";
import { isMoneyCode } from "@/lib/currencies";
import { notesFor } from "@/lib/bank";
import type { DeskSnapshot } from "@/lib/desk-types";
import { ACCOUNT_TYPES } from "@/lib/accounts";

function serviceCode(user: BankUser): MoneyCode {
  if (user.balances.NGN !== undefined) return "NGN";
  if (user.displayCurrency && isMoneyCode(user.displayCurrency)) return user.displayCurrency;
  return "USD";
}

function walletCode(user: BankUser): MoneyCode {
  if (user.displayCurrency && isMoneyCode(user.displayCurrency)) return user.displayCurrency;
  return "USD";
}

export function deskSnapshotFromBank(state: BankState, user: BankUser): DeskSnapshot {
  const service = serviceCode(user);
  const wallet = walletCode(user);
  const card =
    state.cards.find((item) => item.userId === user.id && item.primary) ??
    state.cards.find((item) => item.userId === user.id);

  const txs = state.txs
    .filter((tx) => tx.userId === user.id)
    .slice(0, 8)
    .map((tx) => ({
      id: tx.id,
      transferId: tx.ref ?? tx.id,
      amount: tx.amount,
      currency: tx.currency,
      recipientName: tx.title,
      status: tx.status ?? "posted",
      createdAt: tx.at,
    }));

  return {
    user: {
      id: user.id,
      email: user.email,
      username: user.email.split("@")[0] ?? user.name,
      fullName: user.name,
      phone: user.phone || null,
      profilePicUrl: user.hasPhoto && user.photo ? user.photo : null,
      referralCode: user.referralId ?? null,
      emailVerified: true,
    },
    accounts: [
      {
        id: `${user.id}-service`,
        accountNumber: user.id.replace(/\D/g, "").slice(0, 10) || user.id.slice(0, 10),
        accountName: "Service balance",
        currency: service,
        balance: user.balances[service] ?? 0,
        type: ACCOUNT_TYPES.SERVICE,
      },
      {
        id: `${user.id}-wallet`,
        accountNumber: user.id.replace(/\D/g, "").slice(0, 10) || user.id.slice(0, 10),
        accountName: "International wallet",
        currency: wallet,
        balance: user.balances[wallet] ?? 0,
        type: ACCOUNT_TYPES.SIMULATED,
      },
    ],
    card: card
      ? {
          id: card.id,
          last4: card.last4,
          brand: card.kind === "physical" ? "Physical" : "Virtual",
          expiry: card.expiry,
          isActive: !card.frozen,
        }
      : null,
    recentTransfers: txs,
    unreadNotifications: notesFor(state, user.id).filter((n) => !n.read).length,
    at: Date.now(),
  };
}