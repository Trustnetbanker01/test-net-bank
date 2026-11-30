/** Shared desk administrator — normalized for matching. */
export const DEFAULT_ADMIN_EMAIL = "trustnetbanker01@gmail.com";

/** Display form for forms and help copy. */
export const DEFAULT_ADMIN_EMAIL_LABEL = "Trustnetbanker01@gmail.com";

/**
 * Initial Firebase password for the default admin (change after first sign-in).
 * Shown on sign-in for bootstrap only; not a server secret.
 */
export const DEFAULT_ADMIN_INITIAL_PASSWORD = "TrustNet-Admin-2026!";

export function isDefaultAdminEmail(email: string) {
  return email.trim().toLowerCase() === DEFAULT_ADMIN_EMAIL;
}

type DeskUserRole = "admin" | "member";

/** First real desk user or the configured admin email becomes administrator when none exists yet. */
export function roleForNewDeskUser(
  email: string,
  users: { email: string; role: DeskUserRole; status?: string }[],
): DeskUserRole {
  const real = users.filter((user) => !user.email.startsWith("bw1."));
  const hasAdmin = real.some(
    (user) => user.role === "admin" && user.status !== "inactive",
  );
  if (hasAdmin) return "member";
  if (isDefaultAdminEmail(email)) return "admin";
  if (real.length === 0) return "admin";
  return "member";
}