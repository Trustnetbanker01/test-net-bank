import { loadBank, userByEmail, type BankState, type BankUser } from "@/lib/bank";
import { adoptDeskToken, claimDeskAccount } from "@/lib/desk-sync";
import { firebaseBearer } from "@/lib/vault-client";

function tokenEmail(token: string) {
  const part = token.split(".")[1];
  if (!part) return "";
  try {
    const payload = JSON.parse(atob(part.replace(/-/g, "+").replace(/_/g, "/"))) as { email?: string };
    return typeof payload.email === "string" ? payload.email.trim().toLowerCase() : "";
  } catch {
    return "";
  }
}

export function accountOnDesk(mail: string, token: string, state = loadBank()) {
  const want = new Set([mail.trim().toLowerCase(), tokenEmail(token)].filter(Boolean));
  for (const email of want) {
    const found = userByEmail(state, email);
    if (found) return found;
  }
  const pending = state.users.find((user) => user.pendingEmail && want.has(user.pendingEmail.toLowerCase()));
  if (pending) return pending;
  const real = state.users.filter((user) => !user.email.startsWith("bw1."));
  if (real.length === 1) return real[0];
  return null;
}

function pause(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function pickAccount(mail: string, token: string, extra?: BankState | null) {
  return accountOnDesk(mail, token) ?? (extra ? accountOnDesk(mail, token, extra) : null);
}

/** Firebase already accepted this email — load or create its Firestore profile (Blackworld flow). */
export async function accountFromSession(mail: string, bearer?: string): Promise<BankUser> {
  const token = bearer?.trim() || (await firebaseBearer(true).catch(() => null)) || "";
  if (!token) throw new Error("Sign in again.");
  return accountFromToken(mail, token);
}

export async function accountFromToken(mail: string, token: string): Promise<BankUser> {
  let latest: BankState | null = null;
  for (let attempt = 0; attempt < 8; attempt++) {
    try {
      await adoptDeskToken(token);
      const found = pickAccount(mail, token, latest);
      if (found) return found;
      latest = await claimDeskAccount(token);
      const account = pickAccount(mail, token, latest);
      if (account) return account;
    } catch {
      /* retry until the signed-in profile is on the desk */
    }
    await pause(200 * (attempt + 1));
  }
  latest = (await claimDeskAccount(token)) ?? latest;
  const account = pickAccount(mail, token, latest);
  if (account) return account;
  const fallback =
    latest?.users.find((user) => !user.email.startsWith("bw1.")) ??
    loadBank().users.find((user) => !user.email.startsWith("bw1."));
  if (fallback) return fallback;
  throw new Error("Sign in again.");
}
