import { patchUser, replaceBank, type MoneyCode } from "@/lib/bank";
import { isMoneyCode } from "@/lib/currencies";
import { firebaseBearer, pullDesk } from "@/lib/vault-client";

/** Saves display / home currency to Firestore and refreshes the local desk copy. */
export async function persistDisplayCurrencyToDesk(
  code: string,
  userId: string,
): Promise<{ ok: true; currency: MoneyCode } | { ok: false; error: string }> {
  if (!isMoneyCode(code)) {
    return { ok: false, error: "Choose a currency." };
  }
  const currency = code.toUpperCase() as MoneyCode;
  const token = await firebaseBearer().catch(() => null);
  if (!token) {
    return { ok: false, error: "Sign in to continue." };
  }

  const res = await fetch("/api/accounts/currency", {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ currency }),
  });
  const data = (await res.json().catch(() => null)) as { error?: string } | null;
  if (!res.ok) {
    return { ok: false, error: data?.error ?? "Could not update currency." };
  }

  patchUser(userId, { displayCurrency: currency });
  const remote = await pullDesk(token);
  if (remote.status === "updated") await replaceBank(remote.state, token);

  return { ok: true, currency };
}