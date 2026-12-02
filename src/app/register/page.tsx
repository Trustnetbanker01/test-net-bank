import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthMarketingAside } from "@/components/auth/AuthMarketingAside";
import { ApplyForm } from "@/components/apply-form";
import { AuthSplitLayout } from "@/components/trust/AuthSplitLayout";

export const metadata: Metadata = { title: "Create account" };

export default function RegisterPage() {
  return (
    <AuthSplitLayout
      formDensity="register"
      aside={<AuthMarketingAside variant="register" />}
      form={
        <Suspense fallback={null}>
          <ApplyForm />
        </Suspense>
      }
    />
  );
}