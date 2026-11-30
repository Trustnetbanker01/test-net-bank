/** Routes an active desk administrator may open (Blackworld desk pattern). */
export const ADMIN_DESK_ROUTES = [
  "/dashboard/admin",
  "/dashboard/settings",
  "/dashboard/notifications",
  "/dashboard/create",
  "/dashboard/team",
] as const;

const ADMIN_DESK_SET = new Set<string>(ADMIN_DESK_ROUTES);

export function adminDeskRoute(pathname: string) {
  return ADMIN_DESK_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );
}

export function hrefAllowedForAdminDesk(href: string) {
  return ADMIN_DESK_SET.has(href);
}

export function defaultPathForBankRole(role: "admin" | "member", next?: string) {
  const safe = next?.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
  if (role === "admin" && (safe === "/dashboard" || !adminDeskRoute(safe))) {
    return "/dashboard/admin";
  }
  return safe;
}