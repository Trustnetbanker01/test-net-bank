"use client";

import { Globe2, LockKeyhole, ShieldCheck } from "lucide-react";
import { useI18n } from "@/i18n/provider";
import { cn } from "@/lib/cn";

type Variant = "signIn" | "register" | "forgot";

const COPY: Record<
  Variant,
  { title: string; lead: string; bullets: { key: string; text: string }[] }
> = {
  signIn: {
    title: "Welcome back",
    lead: "Access balances, transfers, cards, and account preferences from one secure dashboard.",
    bullets: [
      { key: "signin-1", text: "Encrypted sign-in with optional PIN and authenticator" },
      { key: "signin-2", text: "Home account currency and display currency in Profile & Settings" },
      { key: "signin-3", text: "Session protected on every device" },
    ],
  },
  register: {
    title: "Open your account",
    lead: "Register with email or Google, set a 4-digit transfer PIN, and complete your profile in minutes.",
    bullets: [
      { key: "reg-1", text: "Bank-grade verification on sign-in" },
      { key: "reg-2", text: "Pick your home ledger currency after sign-in — full ISO list in settings" },
      { key: "reg-3", text: "PIN required for transfers and sensitive actions" },
    ],
  },
  forgot: {
    title: "Account recovery",
    lead: "We email a time-limited link. The same confirmation appears whether or not the address is on file.",
    bullets: [
      { key: "forgot-1", text: "Links expire in one hour" },
      { key: "forgot-2", text: "Reset from a device you trust" },
    ],
  },
};

export function AuthMarketingAside({
  variant,
  className,
}: {
  variant: Variant;
  className?: string;
}) {
  const { t } = useI18n();
  const { title, lead, bullets } = COPY[variant];

  return (
    <section className={cn("auth-aside", className)}>
      <h1 className="auth-aside__title">{t(title)}</h1>
      <p className="auth-aside__lead">{t(lead)}</p>
      <ul className="auth-aside__list">
        {bullets.map((item) => (
          <li key={item.key}>
            <span className="auth-aside__bullet-icon" aria-hidden>
              <BulletIcon index={item.key} />
            </span>
            <span>{t(item.text)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function BulletIcon({ index }: { index: string }) {
  const Icon =
    index.includes("forgot") || index.endsWith("-3")
      ? LockKeyhole
      : index.endsWith("-2")
        ? Globe2
        : ShieldCheck;
  return <Icon className="h-4 w-4" strokeWidth={2} />;
}