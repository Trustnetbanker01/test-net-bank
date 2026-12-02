import { firebaseBearer } from "@/lib/vault-client";
import type { MailKind } from "@/lib/transactional-email";

export async function notifyDeskEvent(input: {
  type: MailKind;
  name?: string;
  amount?: string;
  currency?: string;
  detail?: string;
  to?: string;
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
