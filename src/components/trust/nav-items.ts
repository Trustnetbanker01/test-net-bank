import type { LucideIcon } from "lucide-react";
import {
  ArrowLeftRight,
  Bell,
  Building2,
  Clock,
  CreditCard,
  Home,
  Plus,
  Receipt,
  Settings,
  Gift,
  Headphones,
  Shield,
  ShieldCheck,
  UserPlus,
  Users,
  Zap,
} from "lucide-react";
import { hrefAllowedForAdminDesk } from "@/lib/admin-routes";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  adminOnly?: boolean;
};

export const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Home", icon: Home },
  { href: "/dashboard/send", label: "Send Money", icon: ArrowLeftRight },
  { href: "/dashboard/approvals", label: "OTP Approvals", icon: ShieldCheck },
  { href: "/dashboard/deposit", label: "Add Funds", icon: Plus },
  { href: "/dashboard/cards", label: "Cards & Wallet", icon: CreditCard },
  { href: "/dashboard/statement", label: "Bank Account", icon: Building2 },
  { href: "/dashboard/bills", label: "Bill Payments", icon: Receipt },
  { href: "/dashboard/notifications", label: "Alerts", icon: Bell },
  { href: "/dashboard/transactions", label: "History", icon: Clock },
  { href: "/dashboard/loans", label: "Loans", icon: Zap },
  { href: "/dashboard/referrals", label: "Refer & Earn", icon: Gift },
  { href: "/dashboard/support", label: "Support", icon: Headphones },
  { href: "/dashboard/settings", label: "Profile & Settings", icon: Settings },
  { href: "/dashboard/admin", label: "Admin Console", icon: Shield, adminOnly: true },
  { href: "/dashboard/team", label: "Team", icon: Users, adminOnly: true },
  { href: "/dashboard/create", label: "Create account", icon: UserPlus, adminOnly: true },
];

export type NavSection = {
  id: string;
  /** English catalog key */
  title: string;
  itemHrefs: string[];
};

export const NAV_SECTIONS: NavSection[] = [
  {
    id: "overview",
    title: "Overview",
    itemHrefs: ["/dashboard"],
  },
  {
    id: "money",
    title: "Money",
    itemHrefs: [
      "/dashboard/send",
      "/dashboard/deposit",
      "/dashboard/cards",
      "/dashboard/statement",
      "/dashboard/bills",
      "/dashboard/transactions",
    ],
  },
  {
    id: "grow",
    title: "Grow & security",
    itemHrefs: ["/dashboard/loans", "/dashboard/referrals", "/dashboard/approvals"],
  },
  {
    id: "account",
    title: "Account",
    itemHrefs: ["/dashboard/notifications", "/dashboard/support", "/dashboard/settings"],
  },
  {
    id: "admin",
    title: "Administration",
    itemHrefs: ["/dashboard/admin", "/dashboard/team", "/dashboard/create"],
  },
];

/** Frequent jumps — surfaced on inner pages (mobile wayfinder). */
export const NAV_WAYFINDER_SHORTCUTS: NavItem[] = [
  NAV_ITEMS[1]!,
  NAV_ITEMS[3]!,
  NAV_ITEMS[4]!,
  NAV_ITEMS[11]!,
];

const NAV_BY_HREF = new Map(NAV_ITEMS.map((item) => [item.href, item]));

export function navItemByHref(href: string) {
  return NAV_BY_HREF.get(href);
}

export function navItemActive(pathname: string, href: string) {
  return (
    pathname === href || (href !== "/dashboard" && pathname.startsWith(href))
  );
}

export function resolveNavLabel(pathname: string) {
  const item = NAV_ITEMS.find(
    (n) =>
      pathname === n.href ||
      (n.href !== "/dashboard" && pathname.startsWith(n.href)),
  );
  return item?.label ?? "Dashboard";
}

export function itemsForSection(
  section: NavSection,
  opts?: { includeAdmin?: boolean; adminDeskOnly?: boolean },
) {
  return section.itemHrefs
    .map((href) => navItemByHref(href))
    .filter((item): item is NavItem => {
      if (!item) return false;
      if (opts?.adminDeskOnly) return hrefAllowedForAdminDesk(item.href);
      if (item.adminOnly && !opts?.includeAdmin) return false;
      return true;
    });
}