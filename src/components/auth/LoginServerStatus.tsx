"use client";

import { useEffect, useState } from "react";
import { AlertBanner } from "@/components/ui/AlertBanner";
import { useI18n } from "@/i18n/provider";

type Health = {
  productionReady?: boolean;
  serverFirestore?: string;
  setup?: { vercel?: string; firebaseAuth?: string };
};

export function LoginServerStatus() {
  const { t } = useI18n();
  const [health, setHealth] = useState<Health | null>(null);

  useEffect(() => {
    let stop = false;
    fetch("/api/health/firebase", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!stop && data && typeof data === "object") setHealth(data as Health);
      })
      .catch(() => undefined);
    return () => {
      stop = true;
    };
  }, []);

  if (!health || health.productionReady) return null;

  const hint =
    health.serverFirestore === "not-configured"
      ? t(
          "Server banking is not configured on this host. Add the Firebase service account in Vercel environment variables (FIREBASE_SERVICE_ACCOUNT), redeploy, then try again.",
        )
      : t("Sign-in may not finish until server banking is configured on this host.");

  return (
    <AlertBanner variant="warning" className="mb-4">
      {hint}
      {health.setup?.firebaseAuth ? (
        <span className="mt-2 block text-xs opacity-90">{health.setup.firebaseAuth}</span>
      ) : null}
    </AlertBanner>
  );
}