import { NextResponse } from "next/server";
import { scopeDesk } from "@/lib/desk-scope";
import { readDesk } from "@/lib/desk-store";
import { pickServiceAccount, pickSimulatedAccount } from "@/lib/accounts";
import type { BankUser } from "@/lib/bank";
import { sameOrigin, signedEmail, signedIn } from "@/lib/request-guard";
import { deskUnavailable, withDeskAuth } from "@/lib/firestore-desk";
import { openState } from "@/lib/vault";
import { homeServiceCurrency, homeWalletCurrency } from "@/lib/home-currency";

export const dynamic = "force-dynamic";

function actorFromScoped(users: BankUser[]) {
  return users.find((u) => !u.email.startsWith("bw1.")) ?? users[0] ?? null;
}

export async function GET(request: Request) {
  if (!sameOrigin(request)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  if (!(await signedIn(request))) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  const email = await signedEmail(request);
  const header = request.headers.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";

  let plain;
  try {
    const desk = await withDeskAuth(token, () => readDesk());
    if (!desk) {
      return NextResponse.json({ error: "missing" }, { status: 404 });
    }
    plain = openState(desk.state);
  } catch (error) {
    if (deskUnavailable(error)) {
      return NextResponse.json({ error: "unavailable" }, { status: 503 });
    }
    throw error;
  }

  const scoped = scopeDesk(plain, email);
  const user = actorFromScoped(scoped.users);
  if (!user) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  const isAdmin = user.role === "admin";
  const pendingTransfers = scoped.txs.filter((tx) => tx.userId === user.id && tx.status === "pending").length;

  const body: Record<string, unknown> = {
    at: Date.now(),
    unread: 0,
    pendingTransfers,
    fx: { quoteCurrency: "USD", usdQuote: 1, eurQuote: 1.08 },
  };

  if (isAdmin) {
    const activeUsers = plain.users.filter((u) => u.status === "active").length;
    body.totalUsers = plain.users.length;
    body.activeUsers = activeUsers;
    body.admin = {
      pendingAll: plain.txs.filter((tx) => tx.status === "pending").length,
      loanQueue: 0,
    };
  }

  const serviceCode = homeServiceCurrency(user);
  const walletCode = homeWalletCurrency(user);
  const snapshot = {
    accounts: [
      {
        balance: user.balances[serviceCode] ?? 0,
        currency: serviceCode,
        type: "SERVICE",
      },
      {
        balance: user.balances[walletCode] ?? 0,
        currency: walletCode,
        type: "SIMULATED",
      },
    ],
  };
  const service = pickServiceAccount(snapshot.accounts);
  const wallet = pickSimulatedAccount(snapshot.accounts);
  if (service) {
    body.serviceBalance = service.balance;
    body.serviceCurrency = service.currency;
  }
  if (wallet) {
    body.accountBalance = wallet.balance;
    body.walletCurrency = wallet.currency;
  }

  return NextResponse.json(body, { headers: { "Cache-Control": "no-store" } });
}