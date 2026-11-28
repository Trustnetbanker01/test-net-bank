import { BankLogo } from "@/components/BankLogo";
import { TrustIllustration } from "@/components/illustrations/TrustIllustration";
import { Globe2, LockKeyhole, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/cn";

const COPY = {
  signIn: {
    title: "Welcome back",
    lead: "Access balances, transfers, cards, and account preferences from one secure dashboard.",
    bullets: [
      { icon: ShieldCheck, text: "Encrypted sign-in with optional PIN and authenticator" },
      { icon: Globe2, text: "Home account currency and display currency in Profile & Settings" },
      { icon: LockKeyhole, text: "Session protected on every device" },
    ],
  },
  register: {
    title: "Open your account",
    lead: "Register with email or Google, set a 4-digit transfer PIN, and complete your profile in minutes.",
    bullets: [
      { icon: ShieldCheck, text: "Bank-grade verification on sign-in" },
      { icon: Globe2, text: "Pick your home ledger currency after sign-in — full ISO list in settings" },
      { icon: LockKeyhole, text: "PIN required for transfers and sensitive actions" },
    ],
  },
  forgot: {
    title: "Account recovery",
    lead: "We email a time-limited link. The same confirmation appears whether or not the address is on file.",
    bullets: [
      { icon: ShieldCheck, text: "Links expire in one hour" },
      { icon: LockKeyhole, text: "Reset from a device you trust" },
    ],
  },
} as const;

export function AuthMarketingAside({
  variant,
  className,
}: {
  variant: keyof typeof COPY;
  className?: string;
}) {
  const { title, lead, bullets } = COPY[variant];

  return (
    <section className={cn("auth-aside mx-auto w-full max-w-md xl:max-w-lg", className)}>
      <TrustIllustration variant="auth" className="mb-8 w-full max-w-sm" />
      <BankLogo size="lg" />
      <h1 className="trust-display mt-8 text-balance">{title}</h1>
      <p className="mt-3 text-sm leading-relaxed text-trust-muted">{lead}</p>
      <ul className="auth-aside__list mt-8 space-y-4">
        {bullets.map((item) => {
          const Icon = item.icon;
          return (
            <li key={item.text} className="flex gap-3">
              <span className="auth-aside__bullet-icon" aria-hidden>
                <Icon className="h-4 w-4 text-trust-primary" strokeWidth={2} />
              </span>
              <span className="text-sm leading-snug text-foreground/90">{item.text}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}