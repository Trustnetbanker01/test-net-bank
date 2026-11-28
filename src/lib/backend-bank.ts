import { loadBank, replaceBank, userByEmail, type BankState, type BankUser } from "@/lib/bank";
import { claimDeskAccount, releaseDeskSync } from "@/lib/desk-sync";
import { firebaseBearer, pullDesk, rememberRevision } from "@/lib/vault-client";

export const BACKEND_UNAVAILABLE =
  "Your account could not be loaded from the server. Try again in a moment.";

export const FIRESTORE_SETUP_HINT =
  "Add FIREBASE_SERVICE_ACCOUNT in .env.local (Firebase Console → trust-net-bank → service account JSON), enable Firestore, and add localhost under Authentication → authorized domains.";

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

  const last = userByEmail(loadBank(), mail);
  if (last) {
    releaseDeskSync();
    return last;
  }
  throw new Error(BACKEND_UNAVAILABLE);
}

function returnAccount(account: BankUser) {
  releaseDeskSync();
  return account;
}

function pause(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}