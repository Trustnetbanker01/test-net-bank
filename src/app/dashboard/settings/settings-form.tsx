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
import { openLiveChat } from "@/components/live-chat";
import { WHATSAPP_SUPPORT } from "@/lib/constants";
import { releaseFirebasePush } from "@/lib/firebase-push";
import type { AlertPrefs } from "@/lib/alert-prefs";
import {
  disablePush,
  pushStatus,
  type PushStatus,
} from "@/lib/push";
import { subscribePushAlerts } from "@/lib/push-subscribe";
import { toast } from "@/components/toast";
import { SettingsToggleRow } from "@/components/trust/SettingsToggleRow";
import { profileFormSchema, recordFromFormData, validateForm } from "@/lib/validation";

export function SettingsForm({
  userId,
  defaults,
}: {
  userId: string;
  defaults: {
    fullName: string;
    phone: string;
    profilePicUrl: string;
  };
}) {
  const router = useRouter();
  const { t } = useI18n();
  const confirm = useConfirm();
  const [phone, setPhone] = useState(defaults.phone);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [push, setPush] = useState<PushStatus>("off");
  const [pushError, setPushError] = useState("");
  const [pushBusy, setPushBusy] = useState(false);
  const [alerts, setAlerts] = useState<AlertPrefs>({
    transfers: true,
    security: true,
    statements: true,
  });
  const [alertsBusy, setAlertsBusy] = useState(false);

  useEffect(() => {
    setPush(pushStatus());
    void fetch("/api/profile/alerts")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { alerts?: AlertPrefs } | null) => {
        if (data?.alerts) setAlerts(data.alerts);
      })
      .catch(() => undefined);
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
    const file = fd.get("profilePic") as File;
    let profilePicUrl = (fd.get("profilePicUrl") as string) || "";

    if (file?.size > 0) {
      if (file.size > 2_000_000) {
        setError("Photo must be under 2MB.");
        setSaving(false);
        return;
      }
      profilePicUrl = await readFile(file);
    }

    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: fd.get("fullName"),
        phone: phone.trim() || undefined,
        profilePicUrl,
      }),
    });
    setSaving(false);
    if (!res.ok) {
      setError("Could not update profile.");
      return;
    }
    setMessage("Profile updated.");
    router.refresh();
  }

  async function toggleAlert(key: keyof AlertPrefs) {
    if (alertsBusy) return;
    const next = { ...alerts, [key]: !alerts[key] };
    setAlertsBusy(true);
    const res = await fetch("/api/profile/alerts", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [key]: next[key] }),
    });
    setAlertsBusy(false);
    if (res.ok) {
      const data = (await res.json()) as { alerts?: AlertPrefs };
      if (data.alerts) setAlerts(data.alerts);
    }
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
        await releaseFirebasePush(userId);
        disablePush();
        setPush("off");
        return;
      }
      const result = await subscribePushAlerts(userId);
      setPush(result.status);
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
      title: "Delete account?",
      description:
        "This permanently removes your profile, cards, and history. This cannot be undone.",
      confirmLabel: "Delete account",
      variant: "danger",
    });
    if (!ok) return;
    await fetch("/api/profile", { method: "DELETE" });
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <div className="trust-settings-layout grid min-w-0 max-w-full grid-cols-1 gap-6 sm:gap-7 lg:grid-cols-2 lg:items-start lg:gap-x-8 lg:gap-y-6">
      <section className="trust-settings-profile min-w-0 max-w-full">
        <h2 className="sr-only">{t("Profile")}</h2>
        <form onSubmit={saveProfile} className="space-y-1">
          <Field
            label={t("Full name")}
            name="fullName"
            defaultValue={defaults.fullName}
            required
          />
          <PhoneInput
            label={t("Phone number")}
            value={phone}
            onChange={setPhone}
          />
          <Field
            label="Profile photo URL"
            name="profilePicUrl"
            type="url"
            defaultValue={defaults.profilePicUrl}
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
            <p className="trust-caption mt-1">Max 2MB. URL is used if no file is chosen.</p>
          </div>
          {message ? <AlertBanner variant="success">{message}</AlertBanner> : null}
          {error ? <AlertBanner variant="error">{error}</AlertBanner> : null}
          <Button type="submit" fullWidth={false} className="w-full sm:w-auto" busy={saving}>
            Save changes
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
              onToggle={() => void toggleAlert(row.key)}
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
            rel="noreferrer"
            className="trust-settings-support-link"
          >
            {t("WhatsApp")}
          </a>
        </nav>
      </section>
    </div>
  );
}

function readFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}