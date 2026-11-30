"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertBanner } from "@/components/ui/AlertBanner";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { LocaleCurrencyPreferences } from "@/components/LocaleCurrencyPreferences";
import { useConfirm } from "@/components/ui/ConfirmProvider";
import { PhoneInput } from "@/components/PhoneInput";
import { useI18n } from "@/i18n/provider";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { useSession } from "@/components/session";
import { openLiveChat } from "@/components/live-chat";
import { WHATSAPP_SUPPORT } from "@/lib/constants";
import { releaseFirebasePush } from "@/lib/firebase-push";
import type { AlertPrefs } from "@/lib/alert-prefs";
import { alertsOf, closeOwnAccount, patchUser, type BankUser } from "@/lib/bank";
import {
  disablePush,
  pushStatus,
  type PushStatus,
} from "@/lib/push";
import { photoDataUrl, publishPhoto } from "@/lib/photos";
import { subscribePushAlerts } from "@/lib/push-subscribe";
import { toast } from "@/components/toast";
import { SettingsToggleRow } from "@/components/trust/SettingsToggleRow";
import { profileFormSchema, recordFromFormData, validateForm } from "@/lib/validation";

export function SettingsForm({ user }: { user: BankUser }) {
  const router = useRouter();
  const { t } = useI18n();
  const { signOut } = useSession();
  const confirm = useConfirm();
  const [phone, setPhone] = useState(user.phone);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [push, setPush] = useState<PushStatus>("off");
  const [pushError, setPushError] = useState("");
  const [pushBusy, setPushBusy] = useState(false);
  const [alerts, setAlerts] = useState<AlertPrefs>(() => alertsOf(user));
  const [alertsBusy, setAlertsBusy] = useState(false);

  useEffect(() => {
    setPhone(user.phone);
    setAlerts(alertsOf(user));
  }, [user.id, user.phone, user.alerts]);

  useEffect(() => {
    setPush(pushStatus());
    const onVis = () => setPush(pushStatus());
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  async function saveProfile(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");
    setError("");
    const fd = new FormData(e.currentTarget);
    const profileCheck = validateForm(profileFormSchema, {
      ...recordFromFormData(fd),
      phone: phone.trim() || undefined,
    });
    if (!profileCheck.ok) {
      setError(profileCheck.error);
      return;
    }
    setSaving(true);
    try {
      const fullName = String(fd.get("fullName") ?? "").trim();
      const picUrl = String(fd.get("profilePicUrl") ?? "").trim();
      const file = fd.get("profilePic") as File | null;
      patchUser(user.id, {
        name: fullName,
        phone: phone.trim(),
      });
      if (file && file.size > 0) {
        if (file.size > 2_000_000) {
          setError(t("Photo must be under 2MB."));
          return;
        }
        const image = await photoDataUrl(file);
        await publishPhoto(image);
        patchUser(user.id, { hasPhoto: true });
      } else if (picUrl.startsWith("https://")) {
        patchUser(user.id, { hasPhoto: true, photo: picUrl });
      }
      setMessage(t("Profile updated."));
      router.refresh();
    } catch {
      setError(t("Could not update profile."));
    } finally {
      setSaving(false);
    }
  }

  function toggleAlert(key: keyof AlertPrefs) {
    if (alertsBusy) return;
    const next = { ...alerts, [key]: !alerts[key] };
    setAlertsBusy(true);
    patchUser(user.id, { alerts: next });
    setAlerts(next);
    setAlertsBusy(false);
  }

  async function togglePush() {
    if (pushBusy || push === "unsupported") return;
    const turningOff = push === "on";
    const ok = await confirm({
      title: turningOff ? t("Turn push alerts off?") : t("Turn push alerts on?"),
      description: t("This preference is saved on this device."),
      confirmLabel: turningOff ? t("Turn off") : t("Turn on"),
    });
    if (!ok) return;
    setPushBusy(true);
    setPushError("");
    try {
      if (turningOff) {
        await releaseFirebasePush(user.id);
        disablePush();
        setPush("off");
        return;
      }
      const result = await subscribePushAlerts(user.id);
      setPush(result.status === "on" ? "on" : pushStatus());
      if (result.error) {
        setPushError(t(result.error));
        return;
      }
      if (result.status === "on") {
        toast({
          title: t("Push is on"),
          body: t("Alerts appear when money moves."),
        });
      }
    } finally {
      setPushBusy(false);
    }
  }

  async function deleteAccount() {
    const ok = await confirm({
      title: t("Delete account?"),
      description: t(
        "This deactivates your profile on the shared desk. An administrator can restore access.",
      ),
      confirmLabel: t("Delete account"),
      variant: "danger",
    });
    if (!ok) return;
    const failed = closeOwnAccount(user.id);
    if (failed) {
      toast(failed);
      return;
    }
    signOut();
    router.push("/");
    router.refresh();
  }

  const photoDefault =
    user.hasPhoto && user.photo && !user.photo.startsWith("data:") ? user.photo : "";

  return (
    <div className="trust-settings-layout grid min-w-0 max-w-full grid-cols-1 gap-6 sm:gap-7 lg:grid-cols-2 lg:items-start lg:gap-x-8 lg:gap-y-6">
      <section className="trust-settings-profile min-w-0 max-w-full">
        <h2 className="sr-only">{t("Profile")}</h2>
        <form onSubmit={saveProfile} className="space-y-1">
          <Field
            label={t("Full name")}
            name="fullName"
            defaultValue={user.name}
            required
          />
          <PhoneInput
            label={t("Phone number")}
            value={phone}
            onChange={setPhone}
          />
          <Field
            label={t("Profile photo URL")}
            name="profilePicUrl"
            type="url"
            defaultValue={photoDefault}
            placeholder="https://"
          />
          <div className="py-2">
            <label htmlFor="profile-upload" className="text-sm font-medium text-foreground/90">
              {t("Upload profile picture")}
            </label>
            <input
              id="profile-upload"
              type="file"
              name="profilePic"
              accept="image/*"
              className="mt-1.5 w-full max-w-full rounded-[8px] border border-[color:var(--trust-border-strong)] bg-trust-chrome px-3 py-2 text-sm text-foreground file:mr-3 file:rounded-[var(--trust-radius-button)] file:border-0 file:bg-trust-primary file:px-3 file:py-1 file:text-xs file:font-semibold file:text-white"
            />
            <p className="trust-caption mt-1">
              {t("Max 2MB. Upload overrides URL.")}
            </p>
          </div>
          {message ? <AlertBanner variant="success">{message}</AlertBanner> : null}
          {error ? <AlertBanner variant="error">{error}</AlertBanner> : null}
          <Button type="submit" fullWidth={false} className="w-full sm:w-auto" busy={saving}>
            {t("Save changes")}
          </Button>
        </form>

        <div className="mt-5">
          <ButtonLink href="/dashboard/settings/security" variant="secondary" className="w-full sm:w-auto">
            {t("Account security")}
          </ButtonLink>
        </div>
      </section>

      <section className="trust-settings-prefs min-w-0 max-w-full space-y-6 border-t border-[color:var(--trust-border)] pt-6 lg:border-t-0 lg:pt-0">
        <LocaleCurrencyPreferences embedded />
        <SettingsToggleRow
          title={t("Push alerts")}
          detail={
            push === "unsupported"
              ? t("Push alerts are not available on this device.")
              : push === "denied"
                ? t("Alerts are blocked. Allow them in the site settings.")
                : push === "on"
                  ? t("On. Alerts appear when money moves or we send a notice.")
                  : t("Off. Turn on for transfer and notice alerts.")
          }
          pressed={push === "on"}
          busy={pushBusy}
          disabled={push === "unsupported"}
          onLabel={t("On")}
          offLabel={t("Off")}
          onToggle={() => void togglePush()}
          footer={
            pushError ? (
              <p className="mt-2 text-sm text-red-600" role="alert">
                {pushError}
              </p>
            ) : undefined
          }
        />

        <div className="min-w-0 space-y-3">
          <h3 className="text-sm font-semibold text-foreground">{t("Notifications")}</h3>
          {(
            [
              {
                key: "transfers" as const,
                title: t("Money movement"),
                detail: t("A notice when money arrives or leaves."),
              },
              {
                key: "security" as const,
                title: t("Security"),
                detail: t("Sign-in, password, and verification alerts."),
              },
              {
                key: "statements" as const,
                title: t("Statements"),
                detail: t("Statement and account summary alerts."),
              },
            ] as const
          ).map((row) => (
            <SettingsToggleRow
              key={row.key}
              title={row.title}
              detail={row.detail}
              pressed={alerts[row.key]}
              busy={alertsBusy}
              onLabel={t("On")}
              offLabel={t("Off")}
              onToggle={() => toggleAlert(row.key)}
            />
          ))}
        </div>
      </section>

      <section className="trust-settings-actions min-w-0 max-w-full border-t border-[color:var(--trust-border)] pt-6 lg:col-span-2">
        <div className="trust-settings-action-stack flex min-w-0 max-w-full flex-col gap-3">
          <LogoutButton variant="full" className="!mt-0 shrink-0" />
          <ButtonLink href="/dashboard/loans" variant="secondary" className="!mt-0 w-full max-w-full">
            {t("Borrow Loan")}
          </ButtonLink>
          <Button
            type="button"
            variant="danger"
            className="!mt-0 w-full max-w-full"
            onClick={() => void deleteAccount()}
          >
            {t("Delete Account")}
          </Button>
        </div>

        <nav className="trust-settings-support mt-5" aria-label={t("Support")}>
          <button
            type="button"
            className="trust-settings-support-link"
            onClick={() => openLiveChat()}
          >
            {t("Live chat")}
          </button>
          <Link href="/dashboard/support" className="trust-settings-support-link">
            {t("Open support center")}
          </Link>
          <a
            href={WHATSAPP_SUPPORT}
            target="_blank"
            rel="noopener noreferrer"
            className="trust-settings-support-link"
          >
            {t("WhatsApp")}
          </a>
        </nav>
      </section>
    </div>
  );
}