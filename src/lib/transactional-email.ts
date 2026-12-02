type MailKind = "sign-in" | "deposit" | "withdraw";

type SendArgs = {
  to: string;
  kind: MailKind;
  name?: string;
  amount?: string;
  currency?: string;
};

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function template(args: SendArgs) {
  const name = escapeHtml(args.name?.trim() || "there");
  const headline =
    args.kind === "sign-in"
      ? "New sign-in to TrustNet Bank"
      : args.kind === "deposit"
        ? "Deposit recorded"
        : "Withdrawal recorded";
  const lead =
    args.kind === "sign-in"
      ? "You signed in to your TrustNet Bank desk."
      : args.kind === "deposit"
        ? `A deposit was recorded on your account.`
        : `A withdrawal was recorded on your account.`;
  const amountLine =
    args.amount && args.currency
      ? `<p style="margin:16px 0;font-size:20px;font-weight:600;color:#0a192f">${escapeHtml(args.amount)} ${escapeHtml(args.currency)}</p>`
      : "";

  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"/><meta name="viewport" content="width=device-width"/></head>
<body style="margin:0;background:#f3f4f6;font-family:Inter,Segoe UI,sans-serif;color:#111827">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:32px 16px">
    <tr><td align="center">
      <table role="presentation" width="100%" style="max-width:480px;background:#ffffff;border-radius:12px;border:1px solid #e5e7eb;overflow:hidden">
        <tr><td style="background:#1d4ed8;padding:20px 24px;color:#ffffff;font-size:18px;font-weight:600">TrustNet Bank</td></tr>
        <tr><td style="padding:24px">
          <p style="margin:0 0 8px;font-size:14px;color:#6b7280">Hello ${name},</p>
          <h1 style="margin:0 0 12px;font-size:22px;line-height:1.3;color:#111827">${headline}</h1>
          <p style="margin:0 0 16px;font-size:15px;line-height:1.5;color:#374151">${lead}</p>
          ${amountLine}
          <p style="margin:0;font-size:13px;line-height:1.5;color:#6b7280">If this was not you, sign in and update your password under Profile &amp; Settings, or contact support.</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

/** Optional Resend delivery — skipped when RESEND_API_KEY is unset. */
export async function sendTransactionalEmail(args: SendArgs): Promise<{ ok: boolean; skipped?: boolean; error?: string }> {
  const key = process.env.RESEND_API_KEY?.trim();
  if (!key) return { ok: false, skipped: true };

  const from =
    process.env.RESEND_FROM?.trim() || "TrustNet Bank <onboarding@resend.dev>";
  const subject =
    args.kind === "sign-in"
      ? "TrustNet Bank — sign-in alert"
      : args.kind === "deposit"
        ? "TrustNet Bank — deposit confirmation"
        : "TrustNet Bank — withdrawal confirmation";

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [args.to],
        subject,
        html: template(args),
      }),
    });
    if (!response.ok) {
      const text = await response.text().catch(() => "");
      return { ok: false, error: text || `Resend HTTP ${response.status}` };
    }
    return { ok: true };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Send failed." };
  }
}