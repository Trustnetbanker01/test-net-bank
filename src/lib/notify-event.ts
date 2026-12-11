import { toast } from "@/components/toast";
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
  const response = await fetch("/api/notify/event", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(input),
  }).catch(() => null);
  if (!response) {
    toast("Email was not sent. The desk could not be reached.");
    return;
  }
  const body = (await response.json().catch(() => null)) as { error?: string; emailed?: boolean } | null;
  if (!response.ok) {
    toast(body?.error?.trim() || "Email was not sent.");
    return;
  }
  if (body?.emailed === false) {
    toast("Email was not sent. Mail is not configured.");
  }
}
