export type PendingApprovalPayload = {
  status?: string;
  approvalId?: string;
  expiresAt?: string;
  message?: string;
};

export function isPendingApproval(
  data: PendingApprovalPayload | null | undefined,
): data is PendingApprovalPayload & { status: "pending"; approvalId: string; expiresAt: string } {
  return (
    Boolean(data) &&
    data?.status === "pending" &&
    typeof data.approvalId === "string" &&
    typeof data.expiresAt === "string"
  );
}