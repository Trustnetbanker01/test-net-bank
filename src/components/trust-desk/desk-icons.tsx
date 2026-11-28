export type IconName =
  | "home" | "send" | "plus" | "exchange" | "card" | "receipt" | "loan"
  | "clock" | "bell" | "support" | "settings" | "shield" | "menu" | "close" | "refresh" | "user";

export function DeskIcon({ name, className, size = 16 }: { name: IconName; className?: string; size?: number }) {
  const p = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, className, width: size, height: size, "aria-hidden": true as const };
  if (name === "home") return <svg {...p}><path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1z" /></svg>;
  if (name === "send") return <svg {...p}><path d="M4 12h14M13 6l6 6-6 6" /></svg>;
  if (name === "plus") return <svg {...p}><path d="M12 5v14M5 12h14" /></svg>;
  if (name === "exchange") return <svg {...p}><path d="M7 7h11l-3-3M17 17H6l3 3" /></svg>;
  if (name === "card") return <svg {...p}><rect x="3" y="6" width="18" height="12" rx="2" /><path d="M3 10h18" /></svg>;
  if (name === "receipt") return <svg {...p}><path d="M6 4h12v16l-2-1.5-2 1.5-2-1.5-2 1.5-2-1.5-2 1.5zM9 9h6M9 13h6" /></svg>;
  if (name === "loan") return <svg {...p}><path d="M13 3 4 14h7l-1 7 9-11h-7z" /></svg>;
  if (name === "clock") return <svg {...p}><circle cx="12" cy="12" r="8" /><path d="M12 8v4l3 2" /></svg>;
  if (name === "bell") return <svg {...p}><path d="M6 10a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10.3 21a1.9 1.9 0 0 0 3.4 0" /></svg>;
  if (name === "support") return <svg {...p}><path d="M5 6h14v9H8l-3 3z" /></svg>;
  if (name === "settings") return <svg {...p}><circle cx="12" cy="12" r="3" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>;
  if (name === "shield") return <svg {...p}><path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z" /></svg>;
  if (name === "menu") return <svg {...p} width={18} height={18}><path d="M4 7h16M4 12h16M4 17h16" /></svg>;
  if (name === "close") return <svg {...p}><path d="M6 6l12 12M18 6 6 18" /></svg>;
  if (name === "refresh") return <svg {...p}><path d="M4 4v5h5M20 20v-5h-5M20 9a8 8 0 0 0-14-3M4 15a8 8 0 0 0 14 3" /></svg>;
  if (name === "user") return <svg {...p}><circle cx="12" cy="8" r="3.5" /><path d="M5 20a7 7 0 0 1 14 0" /></svg>;
  return null;
}