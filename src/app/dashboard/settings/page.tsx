"use client";

import { Suspense } from "react";
import { CurrencySetupBanner } from "@/components/auth/CurrencySetupBanner";
import { PageFrame } from "@/components/trust/PageFrame";
import { useAccount } from "@/components/use-account";
import { SettingsForm } from "./settings-form";

export default function SettingsPage() {
  const { user } = useAccount();
  if (!user) return <div className="app-hold" />;

  return (
    <PageFrame title="Profile & Settings" subtitle="Language, currency, security, and alerts" wide>
      <Suspense fallback={null}>
        <CurrencySetupBanner />
      </Suspense>
      <div className="trust-settings-page min-w-0 max-w-full">
      <SettingsForm
        userId={user.id}
        defaults={{
          fullName: user.name,
          phone: user.phone,
          profilePicUrl: user.hasPhoto && user.photo ? user.photo : "",
        }}
      />
      </div>
    </PageFrame>
  );
}