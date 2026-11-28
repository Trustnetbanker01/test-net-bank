import type { BankUser } from "@/lib/bank";

/** Shape expected by TrustNet shell components (from trust-net-bank). */
export type SessionUser = {
  id: string;
  email: string;
  fullName: string;
  role: "ADMIN" | "CLIENT";
  profilePicUrl?: string | null;
};

export function sessionFromBankUser(user: BankUser): SessionUser {
  return {
    id: user.id,
    email: user.email,
    fullName: user.name,
    role: user.role === "admin" ? "ADMIN" : "CLIENT",
    profilePicUrl: user.hasPhoto && user.photo ? user.photo : null,
  };
}