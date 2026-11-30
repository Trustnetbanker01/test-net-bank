import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthMarketingAside } from "@/components/auth/AuthMarketingAside";
import { TrustIllustration } from "@/components/illustrations/TrustIllustration";
import { AuthSplitLayout } from "@/components/trust/AuthSplitLayout";
import { LoginServerStatus } from "@/components/auth/LoginServerStatus";
import { LoginForm } from "@/components/login-form";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <AuthSplitLayout
      mobileHeader={
        <TrustIllustration
          variant="auth"
          className="mx-auto w-full max-w-[min(100%,12.5rem)] sm:max-w-[14rem] md:max-w-[16rem]"
        />
      }
      aside={<AuthMarketingAside variant="signIn" />}
      form={
        <Suspense fallback={<p className="trust-caption text-center">Loading…</p>}>
          <LoginServerStatus />
          <LoginForm />
        </Suspense>
      }
    />
  );
}