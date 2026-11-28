import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthMarketingAside } from "@/components/auth/AuthMarketingAside";
import { TrustIllustration } from "@/components/illustrations/TrustIllustration";
import { ForgotForm } from "@/components/forgot-form";
import { AuthSplitLayout } from "@/components/trust/AuthSplitLayout";

export const metadata: Metadata = { title: "Forgot password" };

export default function ForgotPage() {
  return (
    <AuthSplitLayout
      mobileHeader={
        <TrustIllustration
          variant="auth"
          className="mx-auto w-full max-w-[min(100%,12.5rem)] sm:max-w-[14rem] md:max-w-[16rem]"
        />
      }
      aside={<AuthMarketingAside variant="forgot" />}
      form={
        <Suspense fallback={<p className="trust-caption text-center">Loading…</p>}>
          <ForgotForm />
        </Suspense>
      }
    />
  );
}