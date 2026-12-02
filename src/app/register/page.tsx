import type { Metadata } from "next";
import { AuthMarketingAside } from "@/components/auth/AuthMarketingAside";
import { ApplyForm } from "@/components/apply-form";
import { AuthSplitLayout } from "@/components/trust/AuthSplitLayout";

export const metadata: Metadata = { title: "Create account" };

export default function RegisterPage() {
  return (
    <AuthSplitLayout
      formDensity="register"
      aside={<AuthMarketingAside variant="register" />}
      form={<ApplyForm />}
    />
  );
}