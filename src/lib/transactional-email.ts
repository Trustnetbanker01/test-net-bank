import { PUBLIC_SITE_URL } from "@/lib/constants";

export const MAIL_KINDS = [
  "sign-in",
  "account-opened",
  "transfer-pending",
  "transfer-complete",
  "transfer-declined",
  "deposit-pending",
  "deposit-complete",
  "withdraw-complete",
  "account-credited",
  "account-debited",
  "card-pending",
  "card-issued",
  "exchange-pending",
  "exchange-complete",
  "loan-pending",
  "loan-complete",
  "loan-declined",
  "otp-ready",
  "otp-expired",
] as const;

export type MailKind = (typeof MAIL_KINDS)[number];

export type MailDraft = {
  to: string;
  kind: MailKind;
  name?: string;
  amount?: string;
  currency?: string;
  detail?: string;
  reference?: string;
};

type MailTone = "posted" | "pending" | "declined" | "security" | "welcome";

const COPY: Record<
  MailKind,
  {
    subject: string;
    headline: string;
    lead: string;
    tone: MailTone;
    kicker: string;
  }
> = {
  "sign-in": {
    subject: "Sign-in alert",
    headline: "New sign-in to your desk",
    lead: "A session just opened on your TrustNet Bank account. If this was not you, change your password under Profile & Settings immediately.",
    tone: "security",
    kicker: "Security alert",
  },
  "account-opened": {
    subject: "Your account is ready",
    headline: "Your desk is open",
    lead: "Welcome. Your TrustNet Bank account is live. Sign in with this email to set your home currency, review the ledger, and move funds.",
    tone: "welcome",
    kicker: "Account opened",
  },
  "transfer-pending": {
    subject: "Transfer started — waiting on OTP",
    headline: "Transfer held for OTP",
    lead: "Your transfer is on hold. Nothing leaves the account until you enter the 6-digit OTP from an admin.",
    tone: "pending",
    kicker: "Awaiting OTP",
  },
  "transfer-complete": {
    subject: "Transfer completed",
    headline: "Transfer posted",
    lead: "The transfer has settled. Debited from your account.",
    tone: "posted",
    kicker: "Posted",
  },
  "transfer-declined": {
    subject: "Transfer declined",
    headline: "Transfer not completed",
    lead: "This transfer was declined. No funds were moved.",
    tone: "declined",
    kicker: "Declined",
  },
  "deposit-pending": {
    subject: "Deposit started — waiting on OTP",
    headline: "Deposit held for OTP",
    lead: "Your deposit is on hold. Nothing credits until you enter the 6-digit OTP from an admin.",
    tone: "pending",
    kicker: "Awaiting OTP",
  },
  "deposit-complete": {
    subject: "Deposit completed",
    headline: "Deposit posted",
    lead: "The deposit has settled. Credited to your account.",
    tone: "posted",
    kicker: "Posted",
  },
  "withdraw-complete": {
    subject: "Withdrawal completed",
    headline: "Withdrawal posted",
    lead: "The withdrawal has settled. Debited from your account.",
    tone: "posted",
    kicker: "Posted",
  },
  "account-credited": {
    subject: "Account credited",
    headline: "Credited to your account",
    lead: "Your ledger was credited. Sign in to review the entry.",
    tone: "posted",
    kicker: "Credited",
  },
  "account-debited": {
    subject: "Account debited",
    headline: "Debited from your account",
    lead: "Your ledger was debited. Sign in to review the entry.",
    tone: "posted",
    kicker: "Debited",
  },
  "card-pending": {
    subject: "Card request — waiting on OTP",
    headline: "Card request held for OTP",
    lead: "A card will be added only after you enter the 6-digit OTP from an admin.",
    tone: "pending",
    kicker: "Awaiting OTP",
  },
  "card-issued": {
    subject: "Card added",
    headline: "Card on file",
    lead: "The card is now on your desk and ready to use for deposits where a card is required.",
    tone: "posted",
    kicker: "Issued",
  },
  "exchange-pending": {
    subject: "Exchange started — waiting on OTP",
    headline: "Exchange held for OTP",
    lead: "Your currency exchange is on hold until you enter the 6-digit OTP from an admin.",
    tone: "pending",
    kicker: "Awaiting OTP",
  },
  "exchange-complete": {
    subject: "Exchange completed",
    headline: "Exchange posted",
    lead: "The exchange has settled across your balances.",
    tone: "posted",
    kicker: "Posted",
  },
  "loan-pending": {
    subject: "Loan request received",
    headline: "Loan request received",
    lead: "Your loan request is on file. Funds are not credited until an admin OTP is entered.",
    tone: "pending",
    kicker: "In review",
  },
  "loan-complete": {
    subject: "Loan approved",
    headline: "Loan credited",
    lead: "Your loan is approved. The amount has been credited to your account.",
    tone: "posted",
    kicker: "Approved",
  },
  "loan-declined": {
    subject: "Loan declined",
    headline: "Loan not approved",
    lead: "This loan request was declined. No funds were credited.",
    tone: "declined",
    kicker: "Declined",
  },
  "otp-ready": {
    subject: "OTP ready",
    headline: "Your OTP is ready",
    lead: "An admin created a 6-digit OTP for this request. Collect it from the admin — never from email — then enter it on your desk.",
    tone: "pending",
    kicker: "Action needed",
  },
  "otp-expired": {
    subject: "OTP expired",
    headline: "That OTP has expired",
    lead: "The request is no longer waiting. Start the action again if you still need it.",
    tone: "declined",
    kicker: "Expired",
  },
};

const TONE: Record<MailTone, { bar: string; chipBg: string; chip: string }> = {
  posted: { bar: "#1d4ed8", chipBg: "#eff6ff", chip: "#1d4ed8" },
  pending: { bar: "#b45309", chipBg: "#fff7ed", chip: "#9a3412" },
  declined: { bar: "#b91c1c", chipBg: "#fef2f2", chip: "#991b1b" },
  security: { bar: "#1d4ed8", chipBg: "#eff6ff", chip: "#1e3a8a" },
  welcome: { bar: "#1d4ed8", chipBg: "#eff6ff", chip: "#1d4ed8" },
};

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function usableEmail(value: string) {
  const email = value.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "";
  if (email.startsWith("bw1.")) return "";
  return email;
}

export function isMailKind(value: string): value is MailKind {
  return (MAIL_KINDS as readonly string[]).includes(value);
}

function deskUrl() {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    process.env.NEXT_PUBLIC_APP_URL?.trim() ||
    process.env.APP_URL?.trim() ||
    PUBLIC_SITE_URL;
  return raw.replace(/\/$/, "");
}

function greetingName(raw?: string) {
  const trimmed = raw?.trim() || "";
  if (!trimmed || trimmed.includes("@")) return "there";
  return trimmed.split(/\s+/)[0] ?? "there";
}

function formatAmount(amount?: string, currency?: string) {
  if (!amount || !currency) return null;
  const numeric = Number(amount.replace(/,/g, ""));
  const pretty = Number.isFinite(numeric)
    ? new Intl.NumberFormat("en-US", {
        minimumFractionDigits: Number.isInteger(numeric) ? 0 : 2,
        maximumFractionDigits: 2,
      }).format(numeric)
    : amount;
  return { pretty, currency: currency.toUpperCase() };
}

function metaRow(label: string, value: string) {
  return `<tr>
    <td style="padding:14px 16px 14px 0;border-top:1px solid #e6ebf2;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#6b7280;width:120px;vertical-align:top">${label}</td>
    <td style="padding:14px 0;border-top:1px solid #e6ebf2;font-size:15px;line-height:1.45;color:#122033;font-weight:600">${value}</td>
  </tr>`;
}

export function renderMailText(args: MailDraft) {
  const copy = COPY[args.kind];
  const name = greetingName(args.name);
  const money = formatAmount(args.amount, args.currency);
  const lines = [
    `TrustNet Bank — ${copy.kicker}`,
    "",
    `Hello ${name},`,
    copy.headline,
    copy.lead,
  ];
  if (money) lines.push("", `${money.pretty} ${money.currency}`);
  if (args.detail?.trim()) lines.push(args.detail.trim());
  if (args.reference?.trim()) lines.push(`Reference ${args.reference.trim()}`);
  lines.push(
    "",
    `Open your desk: ${deskUrl()}/login`,
    "",
    "Never share OTPs in email or chat.",
    "TrustNet Bank",
  );
  return lines.join("\n");
}

export function renderMailHtml(args: MailDraft) {
  const copy = COPY[args.kind];
  const tone = TONE[copy.tone];
  const name = escapeHtml(greetingName(args.name));
  const money = formatAmount(args.amount, args.currency);
  const login = `${deskUrl()}/login`;
  const preheader = escapeHtml(`${copy.kicker}. ${copy.lead}`.slice(0, 140));
  const amountBlock = money
    ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:28px 0 4px;background:#f7f8fa;border:1px solid #e6ebf2">
        <tr>
          <td style="padding:18px 22px 6px;font-size:11px;letter-spacing:0.16em;text-transform:uppercase;color:#6b7280">Amount</td>
        </tr>
        <tr>
          <td style="padding:0 22px 18px;font-family:Georgia,'Times New Roman',serif;font-size:34px;line-height:1.1;letter-spacing:-0.03em;color:#0b1f3a">${escapeHtml(money.pretty)}<span style="font-family:Arial,Helvetica,sans-serif;font-size:14px;letter-spacing:0.12em;color:#1d4ed8;font-weight:700">&nbsp;${escapeHtml(money.currency)}</span></td>
        </tr>
      </table>`
    : "";
  const rows = [
    args.detail?.trim()
      ? metaRow("Detail", escapeHtml(args.detail.trim()))
      : "",
    args.reference?.trim()
      ? metaRow("Reference", escapeHtml(args.reference.trim()))
      : "",
  ]
    .filter(Boolean)
    .join("");
  const metaTable = rows
    ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:8px 0 0">${rows}</table>`
    : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="color-scheme" content="light">
  <meta name="supported-color-schemes" content="light">
  <title>${escapeHtml(copy.subject)}</title>
</head>
<body style="margin:0;padding:0;background:#f2f4f7;font-family:Arial,Helvetica,sans-serif;color:#122033">
  <div style="display:none;max-height:0;overflow:hidden;mso-hide:all;font-size:1px;line-height:1px;color:#f2f4f7">${preheader}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#f2f4f7" style="background:#f2f4f7">
    <tr>
      <td align="center" style="padding:36px 16px 48px">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="width:100%;max-width:600px">
          <tr>
            <td style="padding:0 4px 12px;font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#7b8794">Confidential member notice</td>
          </tr>
          <tr>
            <td bgcolor="#ffffff" style="background:#ffffff;border:1px solid #e1e6ee">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td bgcolor="#0b1f3a" style="background:#0b1f3a;padding:26px 32px 22px">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                      <tr>
                        <td width="42" valign="middle" style="width:42px">
                          <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                            <tr>
                              <td width="42" height="42" align="center" valign="middle" bgcolor="#1d4ed8" style="width:42px;height:42px;background:#1d4ed8;color:#ffffff;font-size:18px;font-weight:700;line-height:42px">T</td>
                            </tr>
                          </table>
                        </td>
                        <td valign="middle" style="padding-left:14px">
                          <p style="margin:0;font-size:11px;letter-spacing:0.28em;text-transform:uppercase;color:#93c5fd">TrustNet</p>
                          <p style="margin:3px 0 0;font-size:18px;line-height:1;font-weight:700;letter-spacing:0.16em;color:#ffffff">BANK</p>
                        </td>
                        <td align="right" valign="middle" style="font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#cbd5e1">Account desk</td>
                      </tr>
                    </table>
                  </td>
                </tr>
                <tr>
                  <td height="3" bgcolor="${tone.bar}" style="height:3px;line-height:3px;font-size:0;background:${tone.bar}">&nbsp;</td>
                </tr>
                <tr>
                  <td style="padding:36px 32px 12px">
                    <p style="margin:0;font-size:15px;line-height:1.5;color:#4b5563">Hello ${name},</p>
                    <p style="margin:22px 0 0">
                      <span style="display:inline-block;padding:6px 10px;background:${tone.chipBg};color:${tone.chip};font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase">${escapeHtml(copy.kicker)}</span>
                    </p>
                    <h1 style="margin:16px 0 0;font-size:28px;line-height:1.2;letter-spacing:-0.03em;color:#0b1f3a;font-weight:700">${escapeHtml(copy.headline)}</h1>
                    <p style="margin:14px 0 0;font-size:16px;line-height:1.65;color:#374151">${escapeHtml(copy.lead)}</p>
                    ${amountBlock}
                    ${metaTable}
                    <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:32px 0 0">
                      <tr>
                        <td bgcolor="#0b1f3a" style="background:#0b1f3a">
                          <a href="${escapeHtml(login)}" style="display:inline-block;padding:14px 22px;font-size:14px;font-weight:700;letter-spacing:0.04em;color:#ffffff;text-decoration:none">Open your desk</a>
                        </td>
                      </tr>
                    </table>
                    <p style="margin:16px 0 0;font-size:12px;line-height:1.6;color:#6b7280">If the button does not open, sign in at<br><a href="${escapeHtml(login)}" style="color:#1d4ed8;text-decoration:underline">${escapeHtml(login)}</a></p>
                  </td>
                </tr>
                <tr>
                  <td style="padding:8px 32px 28px">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                      <tr>
                        <td style="border-top:1px solid #e6ebf2;padding-top:18px;font-size:12px;line-height:1.6;color:#6b7280">
                          TrustNet Bank will never ask for your PIN, a one-time code, or a full card number by email. If you did not expect this notice, sign in and change your password.
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:18px 4px 0;font-size:11px;line-height:1.6;letter-spacing:0.08em;text-transform:uppercase;color:#94a3b8">TrustNet Bank · Member notice</td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

const VERIFIED_FROM = "TrustNet Bank <notify@trustnetbank.uk>";

/** Uses the verified trustnetbank.uk sender. A leftover trustnetbank.com address is rewritten. */
function senderAddress() {
  const configured = process.env.RESEND_FROM?.trim();
  if (!configured) return VERIFIED_FROM;
  return configured.replace(/@trustnetbank\.com\b/gi, "@trustnetbank.uk");
}

/** Optional Resend delivery — skipped when RESEND_API_KEY is unset. */
export async function sendTransactionalEmail(
  args: MailDraft,
): Promise<{ ok: boolean; skipped?: boolean; error?: string }> {
  const to = usableEmail(args.to);
  if (!to) return { ok: false, skipped: true };
  const key = process.env.RESEND_API_KEY?.trim();
  if (!key) return { ok: false, skipped: true };

  const from = senderAddress();
  const copy = COPY[args.kind];

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject: `TrustNet Bank — ${copy.subject}`,
        html: renderMailHtml({ ...args, to }),
        text: renderMailText({ ...args, to }),
      }),
    });
    if (!response.ok) {
      const text = await response.text().catch(() => "");
      return { ok: false, error: mailFailure(text, response.status) };
    }
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Send failed.",
    };
  }
}

function mailFailure(raw: string, status: number) {
  try {
    const parsed = JSON.parse(raw) as { message?: string };
    const message = parsed.message?.trim();
    if (message?.toLowerCase().includes("not verified")) {
      return "Email was not sent. Verify trustnetbank.uk in Resend, then publish the TrustNet template.";
    }
    if (message) return message;
  } catch {
    /* Resend sometimes returns plain text. */
  }
  return raw.trim() || `Email was not sent (HTTP ${status}).`;
}

export async function deliverTransactionalMail(jobs: MailDraft[] | undefined) {
  if (!jobs?.length) return;
  const results = await Promise.all(
    jobs.map((job) => sendTransactionalEmail(job)),
  );
  const failed = results.find((item) => !item.ok);
  if (!failed) return;
  return (
    failed.error ||
    (failed.skipped
      ? "Email was not sent. Mail is not configured."
      : "Email was not sent.")
  );
}
