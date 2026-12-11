import type { BankNote, BankState, BankTx, BankUser } from "@/lib/bank";
import { localeTag, money } from "@/lib/bank";

export function receiptHref(txId: string) {
  return `/dashboard/transactions?tx=${encodeURIComponent(txId)}`;
}

/** Resolves a transfer notice to its transaction, including older notes without txId. */
export function findTxForNote(state: BankState, note: BankNote): BankTx | null {
  if (note.txId) {
    const byId = state.txs.find((tx) => tx.id === note.txId);
    if (byId) return byId;
  }
  const ownerId = note.relatedUserId || note.userId;
  if (!ownerId) return null;
  const matched = state.txs.find(
    (tx) => tx.userId === ownerId && tx.title === note.title && tx.at === note.at,
  );
  return matched ?? null;
}

/** Member account an admin notice is about (OTP waiting, account opened, etc.). */
export function subjectUserIdForNote(state: BankState, note: BankNote, viewerId?: string): string | null {
  if (note.relatedUserId && state.users.some((item) => item.id === note.relatedUserId)) {
    return note.relatedUserId;
  }
  const tx = findTxForNote(state, note);
  if (tx?.userId && tx.userId !== viewerId) return tx.userId;
  if (note.title === "Account opened") {
    const email = note.body.split("·").map((part) => part.trim()).find((part) => part.includes("@"));
    if (email) {
      const match = state.users.find((item) => item.email.toLowerCase() === email.toLowerCase());
      if (match) return match.id;
    }
  }
  return null;
}

/** The member-owned note that mirrors an admin’s inbox copy. */
export function subjectNoteForAdminNote(
  state: BankState,
  note: BankNote,
  subjectUserId: string,
): BankNote | null {
  if (note.userId === subjectUserId) return note;
  if (note.txId) {
    const byTx = state.notes.find((item) => item.userId === subjectUserId && item.txId === note.txId);
    if (byTx) return byTx;
  }
  return (
    state.notes.find(
      (item) => item.userId === subjectUserId && item.title === note.title && item.at === note.at,
    ) ?? null
  );
}

/** Deep link for admins into that member’s desk, focused on the matching note/approval. */
export function adminNoteHref(
  state: BankState,
  note: BankNote,
  viewer: Pick<BankUser, "id" | "role"> | null | undefined,
): string | null {
  if (!viewer || viewer.role !== "admin") return null;
  const subjectId = subjectUserIdForNote(state, note, viewer.id);
  if (!subjectId || subjectId === viewer.id) return null;
  const subjectNote = subjectNoteForAdminNote(state, note, subjectId);
  const tx = findTxForNote(state, note);
  const params = new URLSearchParams({ user: subjectId });
  if (subjectNote) params.set("note", subjectNote.id);
  if (tx?.approvalId) params.set("approval", tx.approvalId);
  else if (tx?.id) params.set("tx", tx.id);
  return `/dashboard/admin?${params.toString()}`;
}

export function noteOpenHref(
  state: BankState,
  note: BankNote,
  viewer?: Pick<BankUser, "id" | "role"> | null,
) {
  const adminHref = adminNoteHref(state, note, viewer ?? null);
  if (adminHref) return adminHref;
  const tx = findTxForNote(state, note);
  return tx ? receiptHref(tx.id) : "/dashboard/notifications";
}

export function printReceipt() {
  document.documentElement.classList.add("print-receipt");
  const done = () => {
    document.documentElement.classList.remove("print-receipt");
    window.removeEventListener("afterprint", done);
  };
  window.addEventListener("afterprint", done);
  window.print();
}

function receiptEscape(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function receiptRow(label: string, value: string) {
  return `<tr><th>${receiptEscape(label)}</th><td>${receiptEscape(value)}</td></tr>`;
}

export function downloadReceipt(input: {
  tx: BankTx;
  name: string;
  email: string;
  locale: string;
  labels: {
    receipt: string;
    title: string;
    detail: string;
    reference: string;
    date: string;
    direction: string;
    moneyIn: string;
    moneyOut: string;
    issuedTo: string;
    type?: string;
    description?: string;
    valueDate?: string;
    currency?: string;
    holder?: string;
    email?: string;
    status?: string;
    posted?: string;
    pending?: string;
    expired?: string;
    bankReference?: string;
    authorization?: string;
  };
}) {
  const { tx, name, email, locale, labels } = input;
  const when = new Intl.DateTimeFormat(localeTag(locale), {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(tx.at));
  const amount = `${tx.direction === "in" ? "+" : "−"}${money(tx.amount, tx.currency, locale)}`;
  const status =
    tx.status === "pending"
      ? labels.pending || "Pending"
      : tx.status === "expired"
        ? labels.expired || "Expired"
        : labels.posted || "Posted";
  const rows = [
    receiptRow(labels.type || "Type", labels.title),
    labels.detail ? receiptRow(labels.description || "Description", labels.detail) : "",
    receiptRow(labels.reference, tx.id),
    tx.ref && tx.ref !== tx.id ? receiptRow(labels.bankReference || "Bank reference", tx.ref) : "",
    receiptRow(labels.valueDate || labels.date, when),
    receiptRow(labels.currency || "Currency", tx.currency),
    receiptRow(labels.direction, tx.direction === "in" ? labels.moneyIn : labels.moneyOut),
    receiptRow(labels.holder || "Account holder", name),
    receiptRow(labels.email || "Email", email),
    receiptRow(labels.status || "Status", status),
    tx.approvalId ? receiptRow(labels.authorization || "Authorization", tx.approvalId) : "",
  ]
    .filter(Boolean)
    .join("");
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>TrustNet Bank — ${receiptEscape(labels.receipt)}</title>
  <style>
    body { margin: 0; background: #efeae2; color: #122033; font-family: Arial, Helvetica, sans-serif; }
    main { max-width: 420px; margin: 32px auto; padding: 28px 24px; background: #fbf9f5; border: 1px solid #e3dcd0; }
    header { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; }
    .brand { margin: 0; font-size: 12px; letter-spacing: 0.16em; text-transform: uppercase; }
    .kicker { margin: 4px 0 0; color: #6b7280; font-size: 13px; }
    .status { font-size: 11px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: #1e3a8a; }
    h1 { margin: 22px 0 0; font-size: 22px; }
    .detail { margin: 6px 0 0; color: #4b5563; }
    .amount { margin: 18px 0 8px; font-size: 32px; letter-spacing: -0.03em; }
    .amount.in { color: #0f6b45; }
    table { width: 100%; border-collapse: collapse; margin-top: 12px; }
    th, td { padding: 10px 0; border-top: 1px solid #e7e1d6; vertical-align: top; font-size: 14px; }
    th { width: 38%; text-align: left; color: #6b7280; font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; }
    td { text-align: right; font-weight: 600; }
    footer { margin-top: 18px; text-align: center; color: #6b7280; font-size: 12px; letter-spacing: 0.08em; }
  </style>
</head>
<body>
  <main>
    <header>
      <div>
        <p class="brand">TrustNet Bank</p>
        <p class="kicker">${receiptEscape(labels.receipt)}</p>
      </div>
      <p class="status">${receiptEscape(status)}</p>
    </header>
    <h1>${receiptEscape(labels.title)}</h1>
    ${labels.detail ? `<p class="detail">${receiptEscape(labels.detail)}</p>` : ""}
    <p class="amount${tx.direction === "in" ? " in" : ""}">${receiptEscape(amount)}</p>
    <table>${rows}</table>
    <footer>${receiptEscape(tx.id)}</footer>
  </main>
</body>
</html>`;
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `trustnet-receipt-${tx.id}.html`;
  link.click();
  URL.revokeObjectURL(url);
}
