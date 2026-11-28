"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { openLiveChat } from "@/components/live-chat";
import { useSession } from "@/components/session";
import { useI18n } from "@/i18n/provider";
import { CONTACT_EMAIL } from "@/lib/contact";
import { WHATSAPP_SUPPORT } from "@/lib/constants";

const QUESTIONS = [
  {
    q: "Who can open an account?",
    a: "TrustNet Bank serves personal and business accounts. Complete registration, then set your home currency in Profile & Settings.",
  },
  {
    q: "How do I reach a person?",
    a: "WhatsApp is fastest, or email support. Signed-in customers can open the support desk from the dashboard.",
  },
  {
    q: "How soon will you reply?",
    a: "WhatsApp and web chat are monitored through the day. Email replies typically go out within one business day.",
  },
  {
    q: "How do I send or exchange money?",
    a: "Use Send and Exchange from the dashboard after sign-in.",
  },
  {
    q: "I cannot sign in.",
    a: "Use the email and password on your account, or reset your password from the sign-in page.",
  },
];

export function SupportCenter({ desk = false }: { desk?: boolean }) {
  const { t } = useI18n();
  const { session } = useSession();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<string | null>(QUESTIONS[0].q);
  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return QUESTIONS;
    return QUESTIONS.filter((item) => `${item.q} ${item.a}`.toLowerCase().includes(needle));
  }, [query]);

  return (
    <div className="support-center">
      <section>
        <h2>{t("How can we help?")}</h2>
        <p className="lede">
          {t("Chat on WhatsApp or send a note from this page. Replies come from {email}.", {
            email: CONTACT_EMAIL,
          })}
        </p>
        <dl className="channels">
          <div>
            <dt>{t("WhatsApp")}</dt>
            <dd>
              <a href={WHATSAPP_SUPPORT} target="_blank" rel="noreferrer" className="text-button">
                {t("Chat on WhatsApp")}
              </a>
              <span className="muted">{t("Fastest way to reach support.")}</span>
            </dd>
          </div>
          <div>
            <dt>{t("Email")}</dt>
            <dd>
              <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
              <span className="muted">{t("A reply within one business day.")}</span>
            </dd>
          </div>
          <div>
            <dt>{t("Web chat")}</dt>
            <dd>
              <button type="button" className="text-button" onClick={() => openLiveChat()}>
                {t("Start a chat")}
              </button>
              <span className="muted">{t("Opens when you tap — no floating bubble.")}</span>
            </dd>
          </div>
          {desk ? null : (
            <div>
              <dt>{t("Signed-in support")}</dt>
              <dd>
                {session ? (
                  <Link href="/dashboard/support">{t("Open support center")}</Link>
                ) : (
                  <Link href="/login">{t("Sign in")}</Link>
                )}
                <span className="muted">{t("Messages use the email on the account.")}</span>
              </dd>
            </div>
          )}
        </dl>
      </section>

      <section>
        <h2>{t("Common questions")}</h2>
        <label className="field">
          <span>{t("Search questions")}</span>
          <input value={query} onChange={(event) => setQuery(event.target.value)} autoComplete="off" />
        </label>
        {visible.length === 0 ? (
          <p className="muted">{t("No questions match that search.")}</p>
        ) : (
          <ul className="support-list">
            {visible.map((item) => {
              const expanded = open === item.q;
              return (
                <li key={item.q}>
                  <button
                    type="button"
                    aria-expanded={expanded}
                    onClick={() => setOpen(expanded ? null : item.q)}
                  >
                    {t(item.q)}
                    <span aria-hidden="true">{expanded ? "–" : "+"}</span>
                  </button>
                  {expanded ? <p>{t(item.a)}</p> : null}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}