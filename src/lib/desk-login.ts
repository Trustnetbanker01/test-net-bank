import { loadBank, userByEmail, type BankUser } from "@/lib/bank";
import { adoptDeskToken, claimDeskAccount } from "@/lib/desk-sync";
import { firebaseBearer } from "@/lib/vault-client";

export const DESK_OFFLINE = "The desk could not be loaded. Try again.";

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

export function accountOnDesk(mail: string, token: string) {
  const want = new Set([mail.trim().toLowerCase(), tokenEmail(token)].filter(Boolean));
  const state = loadBank();
  for (const email of want) {
    const found = userByEmail(state, email);
    if (found) return found;
  }
  const pending = state.users.find((user) => user.pendingEmail && want.has(user.pendingEmail.toLowerCase()));
  if (pending) return pending;
  if (state.users.length === 1) return state.users[0];
  return null;
}

function pause(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Firebase already accepted this email — load or create its Firestore profile (Blackworld flow). */
export async function accountFromSession(mail: string, bearer?: string): Promise<BankUser> {
  const token = bearer?.trim() || (await firebaseBearer(true).catch(() => null)) || "";
  if (!token) throw new Error("Sign in again.");
  return accountFromToken(mail, token);
}

export async function accountFromToken(mail: string, token: string): Promise<BankUser> {
  for (let attempt = 0; attempt < 4; attempt++) {
    const loaded = await adoptDeskToken(token);
    const found = accountOnDesk(mail, token);
    if (found) return found;
    if (loaded !== "offline") {
      const claimed = await claimDeskAccount(token);
      const account = accountOnDesk(mail, token);
      if (account) return account;
      if (claimed) {
        const again = accountOnDesk(mail, token);
        if (again) return again;
      }
    }
    await pause(300 * (attempt + 1));
  }
  const last = accountOnDesk(mail, token);
  if (last) return last;
  throw new Error(DESK_OFFLINE);
}