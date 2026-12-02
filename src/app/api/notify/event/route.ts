import { NextResponse } from "next/server";
import { normalizeBank } from "@/lib/bank";
import { withDeskLock } from "@/lib/desk-store";
import { isMailKind, sendTransactionalEmail } from "@/lib/transactional-email";
import { sameOrigin, signedEmail, signedIn } from "@/lib/request-guard";
import { openState } from "@/lib/vault";

export async function POST(request: Request) {
  if (!sameOrigin(request)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  if (!(await signedIn(request))) {
    return NextResponse.json({ error: "Sign in to continue." }, { status: 401 });
  }
  const email = await signedEmail(request);
  if (!email) {
    return NextResponse.json({ error: "Sign in to continue." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid body." }, { status: 400 });
  }

  const record = body && typeof body === "object" ? (body as Record<string, unknown>) : null;
  const kind = typeof record?.type === "string" ? record.type : "";
  if (!isMailKind(kind)) {
    return NextResponse.json({ error: "Unknown event." }, { status: 422 });
  }

  const amount = typeof record?.amount === "string" ? record.amount : undefined;
  const currency = typeof record?.currency === "string" ? record.currency : undefined;
  const name = typeof record?.name === "string" ? record.name : undefined;
  const detail = typeof record?.detail === "string" ? record.detail : undefined;
  const requestedTo = typeof record?.to === "string" ? record.to.trim() : "";

  let to = email;
  if (requestedTo && requestedTo.toLowerCase() !== email.toLowerCase()) {
    const allowed = await withDeskLock(async (current) => {
      if (!current) return { file: null, value: false };
      const users = normalizeBank(openState(current.state)).users;
      const actor = users.find((item) => item.email.toLowerCase() === email.toLowerCase());
      return { file: null, value: actor?.role === "admin" };
    });
    if (!allowed.value) {
      return NextResponse.json({ error: "forbidden" }, { status: 403 });
    }
    to = requestedTo;
  }

  const result = await sendTransactionalEmail({
    to,
    kind,
    name,
    amount,
    currency,
    detail,
  });

  if (result.skipped) {
    return NextResponse.json({ ok: true, emailed: false });
  }
  if (!result.ok) {
    return NextResponse.json({ error: result.error ?? "Could not send." }, { status: 502 });
  }
  return NextResponse.json({ ok: true, emailed: true });
}
