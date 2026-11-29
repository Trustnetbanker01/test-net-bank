"use client";

import { useEffect, useState } from "react";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { CopyButton } from "@/components/copy-button";
import { toast } from "@/components/toast";
import { useAccount } from "@/components/use-account";
import { useI18n } from "@/i18n/provider";
import {
  REFERRAL_CODE,
  REFERRAL_REWARD,
  addReferral,
  ensureReferralCode,
  referralCode,
  when,
} from "@/lib/bank";
import { useFormatLedgerMoney } from "@/hooks/useDisplayMoney";
import { referralDeskSchema, validateForm } from "@/lib/validation";

export function ReferralPanel() {
  const { state, user } = useAccount();
  const { t, locale } = useI18n();
  const formatLedger = useFormatLedgerMoney();
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [ask, setAsk] = useState(false);
  const [origin, setOrigin] = useState("");

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  useEffect(() => {
    if (!user?.id || (user.referralId && REFERRAL_CODE.test(user.referralId))) return;
    ensureReferralCode(user.id);
  }, [user?.id, user?.referralId]);

  if (!state || !user) return null;
  const code = referralCode(user);
  const link = origin ? `${origin}/register?ref=${code}` : code;
  const rows = state.referrals.filter((item) => item.userId === user.id);
  const earned = rows.reduce((sum, item) => sum + (item.status === "earned" ? item.reward : 0), 0);
  const reward = formatLedger(REFERRAL_REWARD, "USD");

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const check = validateForm(referralDeskSchema, {
      company: company.trim(),
      email: email.trim(),
    });
    if (!check.ok) return setError(t(check.error));
    setError("");
    setAsk(true);
  }

  function save() {
    if (!user) return;
    setAsk(false);
    const failed = addReferral({ userId: user.id, company, email });
    if (failed) {
      const message = t(failed);
      toast(message);
      return setError(message);
    }
    setCompany("");
    setEmail("");
    setError("");
    toast(t("Referral saved. You earn when they make a deposit."));
  }

  return (
    <section className="refer" id="referrals" aria-labelledby="referrals-title">
      <div className="refer-top">
        <div>
          <p className="kicker">{t("Refer and earn")}</p>
          <h2 id="referrals-title">{t("Earn {amount}", { amount: reward })}</h2>
          <p>
            {t(
              "Share your code. When an invited account makes a deposit, the credit is added to your account automatically.",
            )}
          </p>
          <div className="refer-code">
            <div>
              <p className="kicker">{t("Your code")}</p>
              <strong className="mono">{code}</strong>
            </div>
            <CopyButton value={link} label="Copy link" />
          </div>
          <p className="muted">
            {t("{count} referred", { count: rows.length })} · {t("{amount} earned", { amount: formatLedger(earned, "USD") })}
          </p>
        </div>
        <form className="stack" onSubmit={submit}>
          <label className="field">
            <span>{t("Company name")}</span>
            <input value={company} onChange={(event) => setCompany(event.target.value)} />
          </label>
          <label className="field">
            <span>{t("Email")}</span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
            />
          </label>
          {error ? <p className="form-error">{error}</p> : null}
          <button className="btn btn-primary" type="submit">
            {t("Refer a company")}
          </button>
        </form>
      </div>
      {rows.length === 0 ? (
        <p className="muted">{t("No referrals yet.")}</p>
      ) : (
        <ul className="refer-list">
          {rows.map((item) => (
            <li key={item.id}>
              <div>
                <strong>{item.company}</strong>
                <span className="muted">
                  {item.email} · {item.status === "earned" ? t("Earned") : t("Invited")}
                  {item.status === "earned" ? ` · ${formatLedger(item.reward, "USD")}` : ""}
                </span>
              </div>
              <span className="mono">{when(item.at, locale)}</span>
            </li>
          ))}
        </ul>
      )}
      <ConfirmDialog
        open={ask}
        title={t("Save this referral?")}
        body={t("{company} is added to your list.", { company: company.trim() })}
        confirmLabel={t("Save referral")}
        onClose={() => setAsk(false)}
        onConfirm={save}
      />
    </section>
  );
}
