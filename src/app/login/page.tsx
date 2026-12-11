import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthMarketingAside } from "@/components/auth/AuthMarketingAside";
import { AuthSplitLayout } from "@/components/trust/AuthSplitLayout";
import { LoginForm } from "@/components/login-form";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <AuthSplitLayout
      screen="sign-in"
      aside={<AuthMarketingAside variant="signIn" />}
      form={
        <Suspense fallback={null}>
          <LoginForm />
        </Suspense>
      }
    />
  );
}