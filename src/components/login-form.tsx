"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useSession } from "@/components/session";
import { AlertBanner } from "@/components/ui/AlertBanner";
import { BankCard } from "@/components/ui/BankCard";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { useI18n } from "@/i18n/provider";
import { authErrorMessage } from "@/components/session";
import { signInWithGoogle } from "@/lib/auth-mail";
import { firebaseAuth } from "@/lib/firebase";
import { bootstrapBankFromBackend } from "@/lib/backend-bank";
import { consumeRecoveryCode, type BankUser } from "@/lib/bank";
import { whenDeskReady } from "@/lib/desk-sync";
import { isSealed } from "@/lib/sealed";
import { checkSealedCode, checkSealedPin } from "@/lib/vault-client";
import { verifyTotp } from "@/lib/totp";
import { validateForm, forgotPasswordSchema, loginEmailSchema } from "@/lib/validation";

function GoogleMark() {
  return (
    <svg
      className="google-mark"
      viewBox="0 0 18 18"
      width="18"
      height="18"
      aria-hidden="true"
    >
      <path
        fill="#4285F4"
        d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z"
      />
      <path
        fill="#34A853"
        d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z"
      />
      <path
        fill="#FBBC05"
        d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z"
      />
      <path
        fill="#EA4335"
        d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z"
      />
    </svg>
  );
}

function safeNext(raw: string | null) {
  if (!raw || !raw.startsWith("/")) return "/dashboard";
  if (raw.startsWith("//") || raw.includes("://")) return "/dashboard";
  return raw;
}

async function verifyStepCodes(
  account: BankUser,
  pin: string,
  code: string,
) {
  const wantsPin = Boolean(account.twoFactor);
  const wantsCode = Boolean(account.totpSecret);
  if (wantsPin) {
    const pinOk = isSealed(account.pin)
      ? await checkSealedPin(account.pin, pin)
      : pin === account.pin;
    if (!pinOk) throw new Error("PIN does not match this account.");
  }
  if (wantsCode && account.totpSecret) {
    const secret = account.totpSecret;
    const codeOk = isSealed(secret)
      ? await checkSealedCode(secret, code, account.recoveryCodes)
      : verifyTotp(secret, code) || consumeRecoveryCode(account.id, code);
    if (!codeOk) throw new Error("That code is not valid.");
    if (isSealed(secret) && code) consumeRecoveryCode(account.id, code);
  }
}

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = safeNext(searchParams.get("next"));
  const { session, signIn, signOut } = useSession();
  const { t } = useI18n();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailOpen, setEmailOpen] = useState(false);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [pin, setPin] = useState("");
  const [code, setCode] = useState("");
  const [checks, setChecks] = useState<{ pin: boolean; code: boolean } | null>(
    null,
  );
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!session || busy || checks) return;
    router.replace(next);
  }, [session, next, router, busy, checks]);

  async function finishLogin(account: BankUser, mail: string) {
    if (account.status !== "active") {
      signOut();
      throw new Error("This account is inactive.");
    }
    await whenDeskReady();
    router.push(next);
  }

  async function afterFirebaseAuth(mail: string, checksShown: typeof checks) {
    const account = await bootstrapBankFromBackend(mail);
    const wantsPin = Boolean(account.twoFactor);
    const wantsCode = Boolean(account.totpSecret);
    if ((wantsPin || wantsCode) && !checksShown) {
      setChecks({ pin: wantsPin, code: wantsCode });
      return null;
    }
    await verifyStepCodes(account, pin, code);
    return account;
  }

  async function continueWithGoogle() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await signInWithGoogle(true);
      const mail = firebaseAuth()?.currentUser?.email?.trim() ?? email.trim();
      if (!mail) {
        setError(t("No account for that email."));
        return;
      }
      setEmail(mail);
      const account = await afterFirebaseAuth(mail, checks);
      if (!account) return;
      await finishLogin(account, mail);
    } catch (reason) {
      signOut();
      setError(t(authErrorMessage(reason)));
    } finally {
      setBusy(false);
    }
  }

  if (session && !busy && !checks) {
    return <div className="app-hold min-h-[14rem] w-full" aria-busy aria-label={t("Sign in")} />;
  }

  return (
    <BankCard
      className="trust-card-spectacle trust-fit-viewport w-full min-w-0 max-w-full"
      title={t("Sign in")}
      subtitle={t("Encrypted access to your TrustNet account")}
      titleClassName="lg:hidden"
    >
        <form
          className="space-y-1"
          autoComplete="off"
          onSubmit={(event) => {
            event.preventDefault();
            if (busy) return;
            const mail = email.trim();
            if (checks) {
              const emailCheck = validateForm(forgotPasswordSchema, { email: mail });
              if (!emailCheck.ok) {
                setError(t(emailCheck.error));
                return;
              }
            } else {
              const check = validateForm(loginEmailSchema, { email: mail, password });
              if (!check.ok) {
                setError(t(check.error));
                return;
              }
            }
            setBusy(true);
            void (async () => {
              try {
                if (!checks) {
                  await signIn(mail, password);
                }
                const account = await afterFirebaseAuth(mail, checks);
                if (!account) {
                  setError("");
                  return;
                }
                await finishLogin(account, mail);
              } catch (reason: unknown) {
                signOut();
                setError(t(authErrorMessage(reason)));
              } finally {
                setBusy(false);
              }
            })();
          }}
        >
          <Field
            label="Email"
            name="login-email"
            type="email"
            autoComplete="off"
            readOnly={!emailOpen}
            value={email}
            onFocus={(event) => {
              event.currentTarget.readOnly = false;
              setEmailOpen(true);
            }}
            onChange={(event) => {
              setEmail(event.target.value);
              setChecks(null);
              setPin("");
              setCode("");
              setError("");
            }}
          />
          {!checks ? (
            <Field
              label="Password"
              name="login-secret"
              type="password"
              autoComplete="off"
              readOnly={!passwordOpen}
              value={password}
              onFocus={(event) => {
                event.currentTarget.readOnly = false;
                setPasswordOpen(true);
              }}
              onChange={(event) => {
                setPassword(event.target.value);
                setChecks(null);
                setPin("");
                setCode("");
                setError("");
              }}
            />
          ) : (
            <AlertBanner variant="info">
              {t("Enter your PIN or authenticator code to finish sign-in.")}
            </AlertBanner>
          )}
          {!checks ? (
            <p className="py-1 text-right">
              <Link
                href={
                  validateForm(forgotPasswordSchema, { email: email.trim() }).ok
                    ? `/forgot?email=${encodeURIComponent(email.trim())}`
                    : "/forgot"
                }
                className="text-sm font-semibold text-trust-primary underline-offset-2 hover:underline"
              >
                {t("Forgot password?")}
              </Link>
            </p>
          ) : null}
          {checks?.pin ? (
            <Field
              label="PIN"
              name="pin"
              type="password"
              inputMode="numeric"
              autoComplete="off"
              maxLength={4}
              value={pin}
              onChange={(event) => {
                setPin(event.target.value);
                setError("");
              }}
            />
          ) : null}
          {checks?.code ? (
            <Field
              label="Authenticator code"
              name="totp"
              inputMode="text"
              autoComplete="one-time-code"
              maxLength={9}
              value={code}
              onChange={(event) => {
                setCode(event.target.value);
                setError("");
              }}
            />
          ) : null}
          {error ? <AlertBanner variant="error">{error}</AlertBanner> : null}
          <Button type="submit" busy={busy} className="min-h-11">
            {t("Sign in")}
          </Button>
        </form>
        {checks ? null : (
          <>
            <div className="relative my-4">
              <span className="trust-caption absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-trust-chrome px-2 text-trust-muted">
                {t("or")}
              </span>
              <div className="border-t border-[color:var(--trust-border)]" />
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={() => void continueWithGoogle()}
              className="trust-btn flex w-full items-center justify-center gap-2 border border-[color:var(--trust-border-strong)] bg-trust-chrome py-3 text-sm font-semibold text-foreground transition hover:border-trust-primary/40 hover:bg-trust-chrome-muted disabled:cursor-wait disabled:opacity-60"
              aria-busy={busy}
            >
              {busy ? <span className="btn-spin" aria-hidden /> : <GoogleMark />}
              {t("Continue with Google")}
            </button>
          </>
        )}
        <p className="trust-caption mt-4 text-center">
          {t("Need an account?")}{" "}
          <Link href="/register" className="font-semibold text-trust-primary underline-offset-2 hover:underline">
            {t("Create account")}
          </Link>
        </p>
    </BankCard>
  );
}