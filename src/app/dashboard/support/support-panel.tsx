"use client";

import Link from "next/link";
import {
  Clock,
  HelpCircle,
  KeyRound,
  Mail,
  MessageCircle,
  Phone,
  Settings,
  Shield,
} from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { openLiveChat } from "@/components/live-chat";
import { WHATSAPP_SUPPORT, SUPPORT_EMAIL } from "@/lib/constants";
import { useI18n } from "@/i18n/provider";

const FAQ = [
  {
    q: "How do I change my home account currency?",
    a: "Open Profile & Settings → Home account currency, pick any ISO code, and tap Update.",
  },
  {
    q: "How do I switch what I see on the dashboard?",
    a: "Use Display currency in the header or Profile & Settings. Balances convert for viewing; your ledger currency stays until you update home currency.",
  },
  {
    q: "A transfer is still pending",
    a: "Transfers above limits may await admin approval. Check History for status or contact us on WhatsApp with your transfer ID.",
  },
  {
    q: "I forgot my password or need to verify email",
    a: "Use Forgot password on the sign-in page, or Account security under Profile & Settings for password and email changes.",
  },
] as const;

/** Dashboard support — matches trust-net-bank layout (WhatsApp-first help desk). */
export function SupportPanel() {
  const { t } = useI18n();

  return (
    <div className="space-y-6">
      <div className="rounded-[8px] border border-[color:var(--trust-border-strong)] bg-gradient-to-br from-trust-primary/10 via-trust-chrome to-trust-surface p-5 sm:p-6">
        <p className="trust-label text-trust-primary">{t("TrustNet client desk")}</p>
        <h2 className="trust-section-title mt-1 text-left">{t("We are here to help")}</h2>
        <p className="trust-caption mt-2 max-w-lg text-pretty leading-relaxed">
          {t("Support for transfers, cards, loans, and account security.")}
        </p>
        <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
          <ButtonLink href={WHATSAPP_SUPPORT} className="!mt-0 sm:w-auto" variant="primary">
            <MessageCircle className="h-4 w-4" aria-hidden />
            {t("Chat on WhatsApp")}
          </ButtonLink>
          <Button
            type="button"
            variant="secondary"
            fullWidth={false}
            className="!mt-0 sm:w-auto"
            onClick={() => openLiveChat()}
          >
            <MessageCircle className="h-4 w-4" aria-hidden />
            {t("Start a chat")}
          </Button>
          <ButtonLink
            href={`mailto:${SUPPORT_EMAIL}`}
            variant="secondary"
            className="!mt-0 sm:w-auto"
          >
            <Mail className="h-4 w-4" aria-hidden />
            {t("Email support")}
          </ButtonLink>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <ContactTile
          icon={Phone}
          title={t("WhatsApp")}
          detail="+234 805 259 6604"
          href={WHATSAPP_SUPPORT}
          external
        />
        <ContactTile
          icon={Mail}
          title={t("Email")}
          detail={SUPPORT_EMAIL}
          href={`mailto:${SUPPORT_EMAIL}`}
        />
        <button
          type="button"
          onClick={() => openLiveChat()}
          className="flex items-start gap-3 rounded-[8px] border border-[color:var(--trust-border)] bg-trust-surface p-4 text-left transition hover:border-trust-primary/40 hover:bg-trust-primary/5"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-trust-primary/10 text-trust-primary">
            <MessageCircle className="h-5 w-5" aria-hidden />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-trust-muted">
              {t("Web chat")}
            </p>
            <p className="mt-0.5 text-sm font-medium text-foreground">
              {t("Start a chat")}
            </p>
            <p className="trust-caption mt-1 text-trust-muted">
              {t("Opens when you tap — no floating bubble.")}
            </p>
          </div>
        </button>
        <ContactTile
          icon={Clock}
          title={t("Hours")}
          detail={t("24/7 desk · fastest on chat")}
        />
        <ContactTile
          icon={Shield}
          title={t("Secure channel")}
          detail={t("Never share OTPs or full card PAN in chat")}
        />
      </div>

      <section>
        <h3 className="text-sm font-semibold text-foreground">{t("Quick help")}</h3>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          <QuickLink href="/dashboard/settings/security" icon={KeyRound} label={t("Account security")} />
          <QuickLink href="/dashboard/settings" icon={Settings} label={t("Profile & Settings")} />
          <QuickLink href="/forgot" icon={HelpCircle} label={t("Forgot password")} />
          <QuickLink href="/dashboard/transactions" icon={Clock} label={t("History")} />
        </ul>
      </section>

      <section>
        <h3 className="text-sm font-semibold text-foreground">{t("Common questions")}</h3>
        <ul className="mt-3 space-y-2">
          {FAQ.map((item) => (
            <li
              key={item.q}
              className="rounded-[8px] border border-[color:var(--trust-border)] bg-trust-chrome/60 px-4 py-3"
            >
              <p className="text-sm font-semibold text-foreground">{t(item.q)}</p>
              <p className="trust-caption mt-1 leading-relaxed text-foreground/85">{t(item.a)}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function ContactTile({
  icon: Icon,
  title,
  detail,
  href,
  external,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  detail: string;
  href?: string;
  external?: boolean;
}) {
  const body = (
    <>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-trust-primary/10 text-trust-primary">
        <Icon className="h-5 w-5" aria-hidden />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wide text-trust-muted">{title}</p>
        <p className="mt-0.5 text-sm font-medium text-foreground [overflow-wrap:anywhere]">{detail}</p>
      </div>
    </>
  );

  if (href) {
    return (
      <a
        href={href}
        target={external ? "_blank" : undefined}
        rel={external ? "noreferrer" : undefined}
        className="flex items-start gap-3 rounded-[8px] border border-[color:var(--trust-border)] bg-trust-surface p-4 transition hover:border-trust-primary/40 hover:bg-trust-primary/5"
      >
        {body}
      </a>
    );
  }

  return (
    <div className="flex items-start gap-3 rounded-[8px] border border-[color:var(--trust-border)] bg-trust-surface p-4">
      {body}
    </div>
  );
}

function QuickLink({
  href,
  icon: Icon,
  label,
}: {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
}) {
  return (
    <li>
      <Link
        href={href}
        className="flex items-center gap-2 rounded-[var(--trust-radius-button)] border border-[color:var(--trust-border)] bg-trust-chrome px-3 py-2.5 text-sm font-semibold text-trust-primary transition hover:bg-trust-primary/10"
      >
        <Icon className="h-4 w-4 shrink-0" aria-hidden />
        {label}
      </Link>
    </li>
  );
}