import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthMarketingAside } from "@/components/auth/AuthMarketingAside";
import { TrustIllustration } from "@/components/illustrations/TrustIllustration";
import { RegisterLoading } from "@/components/auth/RegisterLoading";
import { ApplyForm } from "@/components/apply-form";
import { AuthSplitLayout } from "@/components/trust/AuthSplitLayout";

export const metadata: Metadata = { title: "Create account" };

export default function RegisterPage() {
  return (
    <AuthSplitLayout
      formDensity="register"
      mobileHeader={
        <TrustIllustration
          variant="auth"
          className="mx-auto w-full max-w-[min(100%,11rem)] sm:max-w-[14rem] md:max-w-[15rem] max-[500px]:landscape:max-w-[9rem]"
        />
      }
      aside={<AuthMarketingAside variant="register" />}
      form={
        <Suspense fallback={<RegisterLoading />}>
          <ApplyForm />
        </Suspense>
      }
    />
  );
}