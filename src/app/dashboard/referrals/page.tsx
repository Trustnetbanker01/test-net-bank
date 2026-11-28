import { PageFrame } from "@/components/trust/PageFrame";
import { ReferralPanel } from "@/components/trust/ReferralPanel";

export default function ReferralsPage() {
  return (
    <PageFrame
      title="Refer & Earn"
      subtitle="Invite friends and earn when they fund their account"
    >
      <ReferralPanel />
    </PageFrame>
  );
}