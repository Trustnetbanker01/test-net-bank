import { NextResponse } from "next/server";
import { sendTransactionalEmail } from "@/lib/transactional-email";
import { sameOrigin, signedEmail, signedIn } from "@/lib/request-guard";

const ALLOWED = new Set(["sign-in", "deposit", "withdraw"]);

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
  if (!ALLOWED.has(kind)) {
    return NextResponse.json({ error: "Unknown event." }, { status: 422 });
  }

  const amount = typeof record?.amount === "string" ? record.amount : undefined;
  const currency = typeof record?.currency === "string" ? record.currency : undefined;
  const name = typeof record?.name === "string" ? record.name : undefined;

  const result = await sendTransactionalEmail({
    to: email,
    kind: kind as "sign-in" | "deposit" | "withdraw",
    name,
    amount,
    currency,
  });

  if (result.skipped) {
    return NextResponse.json({ ok: true, emailed: false });
  }
  if (!result.ok) {
    return NextResponse.json({ error: result.error ?? "Could not send." }, { status: 502 });
  }
  return NextResponse.json({ ok: true, emailed: true });
}