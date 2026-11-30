"use client";

import { useEffect, useState } from "react";
import { Bell, X } from "lucide-react";
import { useI18n } from "@/i18n/provider";
import { subscribePushAlerts } from "@/lib/push-subscribe";
import { pushStatus, type PushStatus } from "@/lib/push";
import { ButtonSpinner } from "@/components/ui/Button";
import { toast } from "@/components/toast";
import { cn } from "@/lib/cn";

const DISMISS_KEY = "trustnet-push-prompt";

type Props = {
  userId: string;
};

export function PushSubscribePrompt({ userId }: Props) {
  const { t } = useI18n();
  const [status, setStatus] = useState<PushStatus>("off");
  const [dismissed, setDismissed] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setStatus(pushStatus());
    setDismissed(localStorage.getItem(DISMISS_KEY) === "1");
  }, []);

  if (dismissed || status === "on" || status === "unsupported") return null;

  function dismiss() {
    localStorage.setItem(DISMISS_KEY, "1");
    setDismissed(true);
  }

  async function subscribe() {
    if (busy) return;
    setBusy(true);
    const result = await subscribePushAlerts(userId);
    setStatus(result.status === "on" ? "on" : pushStatus());
    setBusy(false);
    if (result.status === "on") {
      localStorage.setItem(DISMISS_KEY, "1");
      toast({
        title: t("Push is on"),
        body: t("Alerts appear when money moves."),
      });
      setDismissed(true);
      return;
    }
    if (result.error) toast(result.error);
    if (result.status === "denied") dismiss();
  }

  return (
    <div
      className={cn(
        "trust-push-subscribe trust-glass-panel flex items-start gap-3 p-3 sm:p-4",
        status === "denied" && "opacity-95",
      )}
      role="region"
      aria-label={t("Push alerts")}
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-trust-primary/12 text-trust-primary">
        <Bell className="h-5 w-5" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-foreground">{t("Subscribe to alerts")}</p>
        <p className="trust-caption mt-0.5 text-pretty leading-relaxed">
          {status === "denied"
            ? t("Alerts are blocked. Allow them in the site settings.")
            : t("Off. Turn on for transfer and notice alerts.")}
        </p>
        {status !== "denied" ? (
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              className="trust-btn trust-btn-primary inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-white disabled:cursor-wait"
              disabled={busy}
              aria-busy={busy}
              onClick={() => void subscribe()}
            >
              {busy ? <ButtonSpinner /> : null}
              {t("Turn on push alerts")}
            </button>
            <button
              type="button"
              className="trust-btn border border-[color:var(--trust-border-strong)] px-3 py-2 text-xs font-semibold text-trust-muted"
              onClick={dismiss}
            >
              {t("Not now")}
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="trust-btn mt-3 border border-[color:var(--trust-border-strong)] px-3 py-2 text-xs font-semibold text-trust-muted"
            onClick={dismiss}
          >
            {t("Dismiss")}
          </button>
        )}
      </div>
      <button
        type="button"
        onClick={dismiss}
        className="trust-icon-btn -mr-1 -mt-1 flex h-8 w-8 shrink-0 items-center justify-center"
        aria-label={t("Close")}
      >
        <X className="h-4 w-4 text-trust-muted" />
      </button>
    </div>
  );
}