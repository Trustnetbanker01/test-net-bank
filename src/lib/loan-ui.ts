export type LoanStatus = "REQUESTED" | "APPROVED" | "REJECTED" | "DISBURSED" | "REPAID";

export type LoanRequest = {
  id: string;
  amount: number;
  purpose: string;
  tenure: number;
  status: LoanStatus;
  createdAt: string;
};

const KEY = "bw-loan-requests";

export function loadLoans(userId: string): LoanRequest[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(`${KEY}:${userId}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as LoanRequest[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLoans(userId: string, loans: LoanRequest[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(`${KEY}:${userId}`, JSON.stringify(loans));
}

export function newLoanId() {
  return `loan-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}