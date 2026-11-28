"use client";

import { useCallback, useEffect, useState } from "react";
import { PageFrame } from "@/components/trust/PageFrame";
import { OtpDialog } from "@/components/security/OtpDialog";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { ListCard } from "@/components/ui/ListCard";
import { StatusChip } from "@/components/ui/StatusChip";
import { formatOtpCountdown, otpRemainingMs } from "@/lib/otp-security";
import { formatDate } from "@/lib/format";
import { useI18n } from "@/i18n/provider";

type ApprovalRow = {
  id: string;
  kind: string;
  status: string;
  summary: string;
  otpIssued: boolean;
  otpExpiresAt: string;
  createdAt: string;
};

function RowTimer({ expiresAt }: { expiresAt: string }) {
  const { t } = useI18n();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const tick = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(tick);
  }, [expiresAt]);
  const remaining = otpRemainingMs(new Date(expiresAt), now);
  if (remaining <= 0) return <span className="text-red-600">{t("Expired")}</span>;
  return <span className="trust-mono">{formatOtpCountdown(new Date(expiresAt), now)}</span>;
}

export default function ApprovalsPage() {
  const { t } = useI18n();
  const [rows, setRows] = useState<ApprovalRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [otp, setOtp] = useState<{ id: string; expiresAt: string } | null>(null);
  const [otpOpen, setOtpOpen] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    void fetch("/api/approvals", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setRows(d.approvals ?? []))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const waiting = rows.filter((r) => r.status === "PENDING");

  return (
    <PageFrame
      title="Waiting for OTP"
      subtitle="Every action waits here until you enter the 6-digit OTP an admin creates. Nothing moves until then."
      wide
    >
      {loading ? (
        <div className="h-24 animate-pulse rounded-[8px] bg-trust-chrome-muted" aria-busy />
      ) : waiting.length === 0 ? (
        <EmptyState
          title="No pending security checks"
          description="When you send money, pay a bill, or change balances, they appear here until OTP is verified."
        />
      ) : (
        <ul className="space-y-3">
          {waiting.map((item) => (
            <ListCard key={item.id}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold text-foreground">{item.summary}</p>
                  <p className="trust-caption mt-1">
                    {item.kind.replace(/_/g, " ")} · {formatDate(item.createdAt)}
                  </p>
                  <p className="trust-caption mt-1">
                    {item.otpIssued ? t("OTP created — enter it below") : t("Ask admin for OTP")}
                  </p>
                  <p className="trust-mono mt-1 text-xs">
                    {t("Expires")}: <RowTimer expiresAt={item.otpExpiresAt} />
                  </p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <StatusChip status={item.status} />
                  <Button
                    type="button"
                    onClick={() => {
                      setOtp({ id: item.id, expiresAt: item.otpExpiresAt });
                      setOtpOpen(true);
                    }}
                  >
                    {t("Enter OTP")}
                  </Button>
                </div>
              </div>
            </ListCard>
          ))}
        </ul>
      )}

      <OtpDialog
        open={otpOpen}
        approvalId={otp?.id ?? null}
        expiresAt={otp?.expiresAt ?? null}
        onClose={() => setOtpOpen(false)}
        onVerified={() => {
          setOtpOpen(false);
          setOtp(null);
          load();
        }}
      />
    </PageFrame>
  );
}