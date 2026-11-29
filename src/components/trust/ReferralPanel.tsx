"use client";

import { FormEvent, useEffect, useState } from "react";
import { AlertBanner } from "@/components/ui/AlertBanner";
import { BankCard } from "@/components/ui/BankCard";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { StatusChip } from "@/components/ui/StatusChip";
import { formatDate } from "@/lib/format";
import { useFormatLedgerMoney } from "@/hooks/useDisplayMoney";

type ReferralRow = {
  id: string;
  inviteeName: string;
  inviteeEmail: string;
  status: "INVITED" | "EARNED";
  reward: number;
  createdAt: string;
};

type ReferralData = {
  code: string;
  rewardAmount: number;
  rewardCurrency: string;
  earned: number;
  referrals: ReferralRow[];
};

export function ReferralPanel() {
  const formatLedger = useFormatLedgerMoney();
  const [data, setData] = useState<ReferralData | null>(null);
  const [loadError, setLoadError] = useState("");
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [copyHint, setCopyHint] = useState("");
  const [origin, setOrigin] = useState("");

  async function loadReferrals() {
    setLoadError("");
    setLoading(true);
    try {
      const res = await fetch("/api/referrals", { credentials: "same-origin" });
      let json: unknown;
      try {
        json = await res.json();
      } catch {
        setLoadError("Could not load your referral code. Try again in a moment.");
        setData(null);
        return;
      }
      if (!res.ok || typeof json !== "object" || json === null || !("code" in json)) {
        const err =
          typeof json === "object" && json !== null && "error" in json
            ? String((json as { error: unknown }).error)
            : "Could not load your referral code.";
        setLoadError(err);
        setData(null);
        return;
      }
      setData(json as ReferralData);
    } catch {
      setLoadError("Network error. Check your connection and try again.");
      setData(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setOrigin(window.location.origin);
    void loadReferrals();
  }, []);

  async function reload() {
    await loadReferrals();
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    setSaving(true);
    const res = await fetch("/api/referrals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email }),
    });
    const json = await res.json();
    setSaving(false);
    if (!res.ok) {
      setError(json.error ?? "Could not save referral.");
      return;
    }
    setName("");
    setEmail("");
    setMessage("Referral saved. You earn when they register and add funds.");
    await reload();
  }

  async function copyLink() {
    if (!data?.code) return;
    const link = `${origin || ""}/register?ref=${data.code}`;
    try {
      await navigator.clipboard.writeText(link);
      setCopyHint("Link copied");
      window.setTimeout(() => setCopyHint(""), 2000);
    } catch {
      setCopyHint("Copy failed");
    }
  }

  if (loading && !data) {
    return (
      <BankCard title="Refer & Earn" subtitle="Loading your referral code…">
        <p className="text-sm text-trust-muted">Please wait…</p>
      </BankCard>
    );
  }

  if (!data) {
    return (
      <BankCard title="Refer & Earn" subtitle="Could not load referrals">
        {loadError ? <AlertBanner variant="error">{loadError}</AlertBanner> : null}
        <Button type="button" className="mt-3" onClick={() => void loadReferrals()}>
          Try again
        </Button>
      </BankCard>
    );
  }

  const link = origin ? `${origin}/register?ref=${data.code}` : data.code;

  return (
    <div className="space-y-6">
      <section className="trust-refer trust-card trust-card-elevated p-5 sm:p-6">
        <p className="trust-label">Refer & Earn</p>
        <h2 className="trust-display mt-1 text-2xl text-trust-primary">
          Earn {formatLedger(data.rewardAmount, data.rewardCurrency, "compact")}
        </h2>
        <p className="trust-caption mt-2 max-w-xl leading-relaxed">
          Share your link. When someone opens an account with your code and adds funds, the
          reward is credited to your service balance automatically.
        </p>

        <div className="trust-refer-code mt-5">
          <div className="min-w-0 flex-1">
            <p className="trust-label">Your code</p>
            <p className="mt-1 font-mono text-lg font-semibold tracking-wide text-foreground">
              {data.code || "—"}
            </p>
            <p className="mt-2 truncate text-xs text-trust-muted">{link}</p>
          </div>
          <Button type="button" variant="secondary" onClick={copyLink}>
            {copyHint || "Copy link"}
          </Button>
        </div>

        <p className="trust-caption mt-4">
          {data.referrals.length} referred · {formatLedger(data.earned, data.rewardCurrency, "compact")} earned
        </p>
      </section>

      <BankCard title="Refer a friend" subtitle="Save their name and email to track invites">
        <form onSubmit={onSubmit} className="space-y-1">
          <Field
            label="Full name"
            name="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <Field
            label="Email"
            name="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
          />
          {error && <AlertBanner variant="error">{error}</AlertBanner>}
          {message && <AlertBanner variant="success">{message}</AlertBanner>}
          <Button type="submit" busy={saving}>
            Save referral
          </Button>
        </form>
      </BankCard>

      <BankCard title="Your referrals" subtitle="Rewards post when invitees add funds">
        {data.referrals.length === 0 ? (
          <p className="text-sm text-trust-muted">No referrals yet.</p>
        ) : (
          <ul className="trust-refer-list divide-y divide-[color:var(--trust-border)]">
            {data.referrals.map((row) => (
              <li
                key={row.id}
                className="flex flex-wrap items-start justify-between gap-2 py-3 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-foreground">{row.inviteeName}</p>
                  <p className="text-sm text-trust-muted">{row.inviteeEmail}</p>
                </div>
                <div className="text-end">
                  <StatusChip status={row.status === "EARNED" ? "SUCCESSFUL" : "PENDING"} />
                  <p className="trust-caption mt-1">{formatDate(row.createdAt)}</p>
                  {row.status === "EARNED" ? (
                    <p className="text-sm font-semibold text-trust-primary">
                      {formatLedger(row.reward, data.rewardCurrency, "compact")}
                    </p>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </BankCard>
    </div>
  );
}