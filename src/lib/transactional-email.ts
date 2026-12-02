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
  { subject: string; headline: string; lead: string; tone: MailTone; kicker: string }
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
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://trust-net-bank.vercel.app";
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
    <td style="padding:10px 0 0;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#6b7280;width:96px;vertical-align:top">${label}</td>
    <td style="padding:10px 0 0;font-size:14px;line-height:1.45;color:#111827">${value}</td>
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
  lines.push("", `Open your desk: ${deskUrl()}/login`, "", "Never share OTPs in email or chat.", "TrustNet Bank");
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
    ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:22px 0 8px;background:#f8fafc;border:1px solid #e5e7eb">
        <tr><td style="padding:18px 20px 8px;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#6b7280">Amount</td></tr>
        <tr><td style="padding:0 20px 16px;font-family:Georgia,'Times New Roman',serif;font-size:32px;line-height:1.15;letter-spacing:-0.03em;color:#0a192f">${escapeHtml(money.pretty)} <span style="font-size:16px;letter-spacing:0.08em;color:#1d4ed8">${escapeHtml(money.currency)}</span></td></tr>
      </table>`
    : "";
  const rows = [
    args.detail?.trim() ? metaRow("Detail", escapeHtml(args.detail.trim())) : "",
    args.reference?.trim() ? metaRow("Reference", escapeHtml(args.reference.trim())) : "",
  ]
    .filter(Boolean)
    .join("");
  const metaTable = rows
    ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:4px 0 8px">${rows}</table>`
    : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1"/>
  <meta name="color-scheme" content="light"/>
  <title>${escapeHtml(copy.subject)}</title>
</head>
<body style="margin:0;padding:0;background:#e8eef6;font-family:Arial,Helvetica,sans-serif;color:#111827">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0">${preheader}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#e8eef6">
    <tr><td align="center" style="padding:28px 12px 40px">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px">
        <tr><td style="padding:0 8px 14px">
          <p style="margin:0;font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#64748b">Confidential account notice</p>
        </td></tr>
        <tr><td style="background:#ffffff;border:1px solid #d7e0ec;box-shadow:0 18px 40px rgba(10,25,47,0.08)">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
            <tr>
              <td style="background:#0a192f;padding:22px 28px 18px">
                <table role="presentation" cellspacing="0" cellpadding="0">
                  <tr>
                    <td style="width:36px;height:36px;background:#1d4ed8;color:#ffffff;font-size:18px;font-weight:700;letter-spacing:-0.04em;text-align:center;vertical-align:middle;line-height:36px">T</td>
                    <td style="padding-left:12px;vertical-align:middle">
                      <p style="margin:0;font-size:11px;letter-spacing:0.22em;text-transform:uppercase;color:#93c5fd">TrustNet</p>
                      <p style="margin:2px 0 0;font-size:18px;line-height:1.2;font-weight:700;letter-spacing:0.04em;color:#ffffff">BANK</p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr><td style="height:4px;line-height:4px;font-size:0;background:${tone.bar}">&nbsp;</td></tr>
            <tr>
              <td style="padding:28px 28px 8px">
                <p style="margin:0 0 14px;font-size:15px;color:#4b5563">Hello ${name},</p>
                <span style="display:inline-block;padding:5px 10px;background:${tone.chipBg};color:${tone.chip};font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase">${escapeHtml(copy.kicker)}</span>
                <h1 style="margin:14px 0 10px;font-size:26px;line-height:1.22;letter-spacing:-0.03em;color:#0a192f;font-weight:700">${escapeHtml(copy.headline)}</h1>
                <p style="margin:0;font-size:15px;line-height:1.6;color:#374151">${escapeHtml(copy.lead)}</p>
                ${amountBlock}
                ${metaTable}
                <table role="presentation" cellspacing="0" cellpadding="0" style="margin:28px 0 8px">
                  <tr>
                    <td style="background:#1d4ed8">
                      <a href="${escapeHtml(login)}" style="display:inline-block;padding:13px 22px;font-size:14px;font-weight:700;letter-spacing:0.02em;color:#ffffff;text-decoration:none">Open your desk →</a>
                    </td>
                  </tr>
                </table>
                <p style="margin:18px 0 0;font-size:12px;line-height:1.55;color:#6b7280">If the button does not open, sign in at ${escapeHtml(login)}</p>
              </td>
            </tr>
            <tr>
              <td style="padding:20px 28px 24px;border-top:1px solid #eef2f7">
                <p style="margin:0 0 6px;font-size:12px;line-height:1.55;color:#6b7280">TrustNet Bank never asks for a full card number, PIN, or OTP by email. If you did not expect this notice, sign in and update your password.</p>
                <p style="margin:0;font-size:11px;letter-spacing:0.08em;text-transform:uppercase;color:#9ca3af">TrustNet Bank · Member notice</p>
              </td>
            </tr>
          </table>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

/** Optional Resend delivery — skipped when RESEND_API_KEY is unset. */
export async function sendTransactionalEmail(
  args: MailDraft,
): Promise<{ ok: boolean; skipped?: boolean; error?: string }> {
  const to = usableEmail(args.to);
  if (!to) return { ok: false, skipped: true };
  const key = process.env.RESEND_API_KEY?.trim();
  if (!key) return { ok: false, skipped: true };

  const from =
    process.env.RESEND_FROM?.trim() || "TrustNet Bank <onboarding@resend.dev>";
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
      return { ok: false, error: text || `Resend HTTP ${response.status}` };
    }
    return { ok: true };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Send failed." };
  }
}

export function deliverTransactionalMail(jobs: MailDraft[] | undefined) {
  if (!jobs?.length) return Promise.resolve();
  return Promise.all(jobs.map((job) => sendTransactionalEmail(job))).then(() => undefined);
}
