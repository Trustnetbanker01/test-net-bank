import { normalizeBank } from "@/lib/bank";
import { isMoneyCode, type MoneyCode } from "@/lib/currencies";
import { withDeskLock } from "@/lib/desk-store";
import { deskUnavailable, withDeskAuth } from "@/lib/firestore-desk";
import { sameOrigin, signedEmail, signedIn } from "@/lib/request-guard";
import { openState, sealState } from "@/lib/vault";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function bearer(header: string | null) {
  if (!header?.startsWith("Bearer ")) return "";
  return header.slice(7).trim();
}

export async function PATCH(request: Request) {
  if (!sameOrigin(request)) {
    return Response.json({ error: "forbidden" }, { status: 403 });
  }
  if (!(await signedIn(request))) {
    return Response.json({ error: "Sign in to continue." }, { status: 401 });
  }
  const email = await signedEmail(request);
  if (!email) {
    return Response.json({ error: "Sign in to continue." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid" }, { status: 400 });
  }
  const record = body && typeof body === "object" ? (body as { currency?: unknown }) : null;
  const currency = typeof record?.currency === "string" ? record.currency.trim().toUpperCase() : "";
  if (!isMoneyCode(currency)) {
    return Response.json({ error: "Choose a currency." }, { status: 422 });
  }

  const token = bearer(request.headers.get("authorization"));
  type CurrencyReply = { kind: "ok"; currency: string } | { kind: "err"; error: string; status: number };
  try {
    const outcome = await withDeskAuth(token, () =>
      withDeskLock<CurrencyReply>(async (current) => {
        if (!current) {
          return {
            file: null,
            value: { kind: "err" as const, error: "The desk is not ready.", status: 503 },
          };
        }
        const plain = normalizeBank(openState(current.state));
        const user = plain.users.find((item) => item.email.toLowerCase() === email.toLowerCase());
        if (!user || user.status !== "active") {
          return { file: null, value: { kind: "err" as const, error: "Sign in to continue.", status: 401 } };
        }
        const next = {
          ...plain,
          users: plain.users.map((item) =>
            item.id === user.id ? { ...item, displayCurrency: currency as MoneyCode } : item,
          ),
        };
        let sealed = next;
        try {
          sealed = sealState(next);
        } catch {
          sealed = next;
        }
        return {
          file: { revision: current.revision + 1, state: sealed },
          value: { kind: "ok" as const, currency },
        };
      }),
    );
    const value = outcome as
      | { kind: "ok"; currency: string }
      | { kind: "err"; error: string; status: number }
      | { currency?: string; error?: string; status?: number };
    if ("kind" in value && value.kind === "err") {
      return Response.json({ error: value.error }, { status: value.status });
    }
    if ("error" in value && value.error) {
      return Response.json({ error: value.error }, { status: value.status ?? 400 });
    }
    const saved =
      "kind" in value && value.kind === "ok"
        ? value.currency
        : value.currency ?? currency;
    return Response.json({ currency: saved }, { status: 200 });
  } catch (error) {
    if (deskUnavailable(error)) {
      return Response.json({ error: "The desk could not be reached." }, { status: 503 });
    }
    return Response.json({ error: "Could not update currency." }, { status: 400 });
  }
}