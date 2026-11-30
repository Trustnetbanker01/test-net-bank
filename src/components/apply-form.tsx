"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AlertBanner } from "@/components/ui/AlertBanner";
import { BankCard } from "@/components/ui/BankCard";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { PhoneInput } from "@/components/PhoneInput";
import { AuthCurrencyNote } from "@/components/auth/AuthCurrencyNote";
import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton";
import { authErrorMessage, useSession } from "@/components/session";
import { useI18n } from "@/i18n/provider";
import { applySchema } from "@/lib/account-schema";
import { validateForm } from "@/lib/validation";
import { addUser, linkReferral, loadBank, REFERRAL_CODE, userByEmail } from "@/lib/bank";
import { whenDeskReady } from "@/lib/desk-sync";
import { firebaseAuth } from "@/lib/firebase";

const empty = {
  first: "",
  last: "",
  email: "",
  password: "",
  confirmPassword: "",
  phone: "",
  pin: "",
  confirm: "",
};

export function ApplyForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { session, signUp, signOut } = useSession();
  const { t } = useI18n();
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [referral, setReferral] = useState("");
  /** True while this form is creating an account (skip generic session redirect). */
  const signupActive = useRef(false);

  useEffect(() => {
    const code = searchParams.get("ref")?.trim().toUpperCase() ?? "";
    if (REFERRAL_CODE.test(code)) setReferral(code);
  }, [searchParams]);

  useEffect(() => {
    if (!session || busy || signupActive.current) return;
    router.replace("/dashboard");
  }, [session, router, busy]);

  function set<K extends keyof typeof empty>(key: K, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      const related = key === "password" ? "confirmPassword" : key === "pin" ? "confirm" : "";
      if (!current[key] && !(related && current[related]) && !current._form) return current;
      const next = { ...current };
      delete next[key];
      delete next._form;
      if (related) delete next[related];
      return next;
    });
  }

  async function undoSignIn() {
    const current = firebaseAuth()?.currentUser;
    if (current) await current.delete().catch(() => {});
    signOut();
  }

  function finish(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    const check = validateForm(applySchema, form);
    if (!check.ok) {
      setErrors(check.fields);
      return;
    }
    setBusy(true);
    signupActive.current = true;
    const email = form.email.trim();
    const name = `${form.first.trim()} ${form.last.trim()}`.trim();
    void (async () => {
      try {
        await signUp(email, form.password);
        await whenDeskReady();
        if (userByEmail(loadBank(), email)) {
          await undoSignIn();
          signupActive.current = false;
          setErrors({ _form: t("That email already has an account.") });
          setBusy(false);
          return;
        }
        const result = addUser({
          name,
          email,
          phone: form.phone.trim(),
          pin: form.pin,
          balance: 0,
          issueCard: false,
        });
        if (result.error) {
          await undoSignIn();
          signupActive.current = false;
          setErrors({ _form: result.error });
          setBusy(false);
          return;
        }
        if (referral) linkReferral(referral, name, email);
        router.push("/dashboard/settings?setup=currency");
        /* Keep busy + form visible until navigation unmounts */
      } catch (reason: unknown) {
        signupActive.current = false;
        setErrors({ _form: authErrorMessage(reason) });
        setBusy(false);
      }
    })();
  }

  if (session && !signupActive.current) {
    return (
      <BankCard
        className="auth-register-card trust-card-spectacle trust-fit-viewport w-full min-w-0 max-w-full p-[clamp(1rem,3.2vw,1.5rem)] sm:p-5 md:p-6"
        title={t("Create account")}
        titleClassName="lg:hidden [&_p]:mx-auto [&_p]:max-w-[32ch] [&_p]:text-balance"
      >
        <Button type="button" busy className="min-h-11 sm:max-w-none">
          {t("Create account")}
        </Button>
      </BankCard>
    );
  }

  return (
    <BankCard
      className="auth-register-card trust-card-spectacle trust-fit-viewport w-full min-w-0 max-w-full p-[clamp(1rem,3.2vw,1.5rem)] sm:p-5 md:p-6"
      title={t("Create account")}
      subtitle={t("Secure registration · currency set in settings after sign-in")}
      titleClassName="lg:hidden [&_p]:mx-auto [&_p]:max-w-[32ch] [&_p]:text-balance"
    >
      {referral ? (
        <AlertBanner variant="success">{t("Referred with {code}.", { code: referral })}</AlertBanner>
      ) : null}
      <Field
        label="Support or referral code (optional)"
        name="referralCode"
        value={referral}
        onChange={(e) => setReferral(e.target.value.trim().toUpperCase())}
        autoComplete="off"
        rawLabel
      />
      <form onSubmit={finish} className="auth-register-fields min-w-0 space-y-0">
        <div className="grid min-w-0 grid-cols-1 gap-0 min-[420px]:grid-cols-2 min-[420px]:gap-x-3">
          <Field
            label="First name"
            name="firstName"
            autoComplete="given-name"
            value={form.first}
            onChange={(e) => set("first", e.target.value)}
            error={errors.first ? t(errors.first) : undefined}
            required
          />
          <Field
            label="Last name"
            name="lastName"
            autoComplete="family-name"
            value={form.last}
            onChange={(e) => set("last", e.target.value)}
            error={errors.last ? t(errors.last) : undefined}
            required
          />
        </div>
        <Field
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          value={form.email}
          onChange={(e) => set("email", e.target.value)}
          error={errors.email ? t(errors.email) : undefined}
          required
        />
        <PhoneInput
          label={t("Phone")}
          value={form.phone}
          onChange={(value) => set("phone", value)}
        />
        {errors.phone ? (
          <p className="py-1 text-xs font-medium text-red-600" role="alert">
            {t(errors.phone)}
          </p>
        ) : null}
        <Field
          label="Password (min 8 characters)"
          name="password"
          type="password"
          autoComplete="new-password"
          value={form.password}
          onChange={(e) => set("password", e.target.value)}
          error={errors.password ? t(errors.password) : undefined}
          required
        />
        <Field
          label="Confirm password"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          value={form.confirmPassword}
          onChange={(e) => set("confirmPassword", e.target.value)}
          error={errors.confirmPassword ? t(errors.confirmPassword) : undefined}
          required
        />
        <AuthCurrencyNote />
        <div className="border-t border-[color:var(--trust-border)] pt-3">
          <p className="trust-label mb-2">{t("Transfer PIN")}</p>
          <div className="grid min-w-0 grid-cols-1 gap-0 min-[420px]:grid-cols-2 min-[420px]:gap-x-3">
            <Field
              label="Transfer PIN (4 digits)"
              name="pin"
              inputMode="numeric"
              autoComplete="off"
              maxLength={4}
              value={form.pin}
              onChange={(e) => set("pin", e.target.value.replace(/\D/g, "").slice(0, 4))}
              error={errors.pin ? t(errors.pin) : undefined}
              required
            />
            <Field
              label="Confirm PIN"
              name="confirmPin"
              inputMode="numeric"
              autoComplete="off"
              maxLength={4}
              value={form.confirm}
              onChange={(e) => set("confirm", e.target.value.replace(/\D/g, "").slice(0, 4))}
              error={errors.confirm ? t(errors.confirm) : undefined}
              required
            />
          </div>
        </div>
        {errors._form ? (
          <AlertBanner variant="error" className="mt-2 text-pretty">
            {t(errors._form)}
          </AlertBanner>
        ) : null}
        <Button type="submit" busy={busy} className="min-h-11 sm:max-w-none" aria-live="polite">
          {busy ? t("Creating account") : t("Create account")}
        </Button>
      </form>
      <div className="relative my-4">
        <span className="trust-caption absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-trust-chrome px-2 text-trust-muted">
          {t("or")}
        </span>
        <div className="border-t border-[color:var(--trust-border)]" />
      </div>
      <GoogleSignInButton next="/dashboard/settings?setup=currency" />
      <p className="trust-caption mt-4 text-center">
        {t("Already registered?")}{" "}
        <Link href="/login" className="font-semibold text-trust-primary underline-offset-2 hover:underline">
          {t("Sign in")}
        </Link>
      </p>
    </BankCard>
  );
}