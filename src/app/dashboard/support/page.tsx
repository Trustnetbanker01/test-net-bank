import { PageFrame } from "@/components/trust/PageFrame";
import { SupportPanel } from "./support-panel";

export default function SupportPage() {
  return (
    <PageFrame title="Support" subtitle="Live chat · WhatsApp · account FAQs" wide>
      <SupportPanel />
    </PageFrame>
  );
}