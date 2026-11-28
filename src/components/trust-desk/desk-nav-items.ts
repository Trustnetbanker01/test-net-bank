import type { IconName } from "./desk-icons";

export type DeskNavItem = {
  href: string;
  label: string;
  icon: IconName;
  adminOnly?: boolean;
};

export const DESK_NAV_ITEMS: DeskNavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: "home" },
  { href: "/dashboard/send", label: "Send", icon: "send" },
  { href: "/dashboard/deposit", label: "Deposit", icon: "plus" },
  { href: "/dashboard/exchange", label: "Exchange", icon: "exchange" },
  { href: "/dashboard/cards", label: "Cards", icon: "card" },
  { href: "/dashboard/bills", label: "Pay bills", icon: "receipt" },
  { href: "/dashboard/loans", label: "Loans", icon: "loan" },
  { href: "/dashboard/transactions", label: "Activity", icon: "clock" },
  { href: "/dashboard/notifications", label: "Notifications", icon: "bell" },
  { href: "/dashboard/support", label: "Support", icon: "support" },
  { href: "/dashboard/settings", label: "Settings", icon: "settings" },
  { href: "/dashboard/admin", label: "Admin", icon: "shield", adminOnly: true },
];