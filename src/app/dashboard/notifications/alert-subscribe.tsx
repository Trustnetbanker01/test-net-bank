"use client";

import { Bell } from "lucide-react";
import { useEffect, useState } from "react";
import { ButtonSpinner } from "@/components/ui/Button";
import { toast } from "@/components/toast";
import { useI18n } from "@/i18n/provider";
import { subscribePushAlerts } from "@/lib/push-subscribe";
import { pushStatus, type PushStatus } from "@/lib/push";

export function AlertSubscribeCard({ userId }: { userId: string }) {
  const { t } = useI18n();
  const [status, setStatus] = useState<PushStatus>("off");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setStatus(pushStatus());
    const onVis = () => setStatus(pushStatus());
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  if (status === "on" || status === "unsupported") return null;

  async function subscribe() {
    if (busy) return;
    setBusy(true);
    const result = await subscribePushAlerts(userId);
    setStatus(result.status);
    setBusy(false);
    if (result.status === "on") {
      toast({
        title: t("Push is on"),
        body: t("Alerts appear when money moves."),
      });
    } else if (result.error) {
      toast(result.error);
    }
  }

  return (
    <div className="trust-glass-panel mb-4 w-full p-4">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-trust-primary/12 text-trust-primary">
          <Bell className="h-5 w-5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="trust-glass-toast__title">{t("Subscribe to alerts")}</p>
          <p className="trust-glass-toast__body mt-1">
            {status === "denied"
              ? t("Alerts are blocked. Allow them in the site settings.")
              : t("Off. Turn on for transfer and notice alerts.")}
          </p>
          {status !== "denied" ? (
            <button
              type="button"
              className="trust-btn trust-btn-primary mt-3 inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-white disabled:cursor-wait"
              disabled={busy}
              aria-busy={busy}
              onClick={() => void subscribe()}
            >
              {busy ? <ButtonSpinner /> : null}
              {t("Turn on push alerts")}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}