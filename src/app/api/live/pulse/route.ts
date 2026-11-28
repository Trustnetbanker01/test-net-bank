import { NextResponse } from "next/server";
import { loadBank } from "@/lib/bank";
import { pickServiceAccount, pickSimulatedAccount } from "@/lib/accounts";

export const dynamic = "force-dynamic";

export async function GET() {
  const state = loadBank();
  const activeUsers = state.users.filter((u) => u.status === "active").length;
  const pendingTransfers = state.txs.filter((tx) => tx.status === "pending").length;

  const body = {
    at: Date.now(),
    unread: 0,
    totalUsers: state.users.length,
    activeUsers,
    pendingTransfers,
    fx: { quoteCurrency: "USD", usdQuote: 1, eurQuote: 1.08 },
  };

  const first = state.users.find((u) => u.status === "active");
  if (first) {
    const snapshot = {
      accounts: [
        {
          balance: first.balances.NGN ?? first.balances.USD ?? 0,
          currency: first.balances.NGN !== undefined ? "NGN" : "USD",
          type: "SERVICE",
        },
        {
          balance: first.balances[first.displayCurrency ?? "USD"] ?? 0,
          currency: first.displayCurrency ?? "USD",
          type: "SIMULATED",
        },
      ],
    };
    const service = pickServiceAccount(snapshot.accounts);
    const wallet = pickSimulatedAccount(snapshot.accounts);
    if (service) {
      Object.assign(body, {
        serviceBalance: service.balance,
        serviceCurrency: service.currency,
      });
    }
    if (wallet) {
      Object.assign(body, {
        accountBalance: wallet.balance,
        walletCurrency: wallet.currency,
      });
    }
  }

  return NextResponse.json(body, { headers: { "Cache-Control": "no-store" } });
}