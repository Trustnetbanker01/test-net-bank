import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthMarketingAside } from "@/components/auth/AuthMarketingAside";
import { ForgotForm } from "@/components/forgot-form";
import { AuthSplitLayout } from "@/components/trust/AuthSplitLayout";

export const metadata: Metadata = { title: "Forgot password" };

export default function ForgotPage() {
  return (
    <AuthSplitLayout
      aside={<AuthMarketingAside variant="forgot" />}
      form={
        <Suspense fallback={null}>
          <ForgotForm />
        </Suspense>
      }
    />
  );
}