import { loadBank, replaceBank, userByEmail, type BankState, type BankUser } from "@/lib/bank";
import { claimDeskAccount, releaseDeskSync } from "@/lib/desk-sync";
import { firebaseBearer, pullDesk, rememberRevision } from "@/lib/vault-client";

export const BACKEND_UNAVAILABLE =
  "Your account could not be loaded from the server. Try again in a moment.";

export const FIRESTORE_SETUP_HINT =
  "On Vercel, set FIREBASE_SERVICE_ACCOUNT to your service-account JSON (Project → Settings → Environment Variables), then redeploy.";

async function pullWithToken(token: string) {
  let remote = await pullDesk(token);
  if (remote.status === "offline") remote = await pullDesk(token);
  return remote;
}

async function applyPull(
  remote: Awaited<ReturnType<typeof pullDesk>>,
  token: string,
): Promise<BankState | null> {
  if (remote.status === "updated") {
    rememberRevision(remote.revision);
    await replaceBank(remote.state, token);
    return remote.state;
  }
  if (remote.status === "current") return loadBank();
  return null;
}

/** Loads or creates the bank profile through /api/desk only (no client Firestore). */
export async function bootstrapBankFromBackend(email: string, bearer?: string): Promise<BankUser> {
  const mail = email.trim().toLowerCase();
  if (!mail) throw new Error("Sign in again.");

  let token = bearer?.trim() || (await firebaseBearer(true).catch(() => null)) || "";
  if (!token) throw new Error("Sign in again.");

  for (let attempt = 0; attempt < 3; attempt++) {
    let remote = await pullWithToken(token);
    if (remote.status === "missing") {
      const claimed = await claimDeskAccount(token);
      if (!claimed && attempt < 2) {
        await pause(250 * (attempt + 1));
        continue;
      }
      remote = await pullWithToken(token);
    }

    const state = await applyPull(remote, token);
    if (state) {
      const account = userByEmail(state, mail);
      if (account) return returnAccount(account);
    }

    if (remote.status === "offline") {
      token = (await firebaseBearer(true).catch(() => null)) || token;
      await pause(300 * (attempt + 1));
      continue;
    }

    await pause(200 * (attempt + 1));
  }

  throw new Error(`${BACKEND_UNAVAILABLE} ${FIRESTORE_SETUP_HINT}`);
}

function returnAccount(account: BankUser) {
  releaseDeskSync();
  return account;
}

function pause(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}