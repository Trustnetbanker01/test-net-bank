import { firebaseBearer } from "@/lib/vault-client";

export async function notifyDeskEvent(input: {
  type: "sign-in" | "deposit" | "withdraw";
  name?: string;
  amount?: string;
  currency?: string;
}) {
  const token = await firebaseBearer().catch(() => null);
  if (!token) return;
  await fetch("/api/notify/event", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(input),
  }).catch(() => undefined);
}