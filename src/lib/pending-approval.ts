export type PendingApprovalPayload = {
  status?: string;
  approvalId?: string;
  expiresAt?: string;
  message?: string;
  id?: string;
};

export type PendingApproval = {
  status: "pending";
  approvalId: string;
  expiresAt: string;
};

export function extractPendingApproval(data: unknown): PendingApproval | null {
  if (!data || typeof data !== "object" || Array.isArray(data)) return null;
  const row = data as PendingApprovalPayload;
  if (row.status !== "pending") return null;
  const approvalId =
    typeof row.approvalId === "string"
      ? row.approvalId
      : typeof row.id === "string"
        ? row.id
        : "";
  const expiresAt = typeof row.expiresAt === "string" ? row.expiresAt : "";
  if (!approvalId || !expiresAt) return null;
  return { status: "pending", approvalId, expiresAt };
}

export function isPendingApproval(
  data: PendingApprovalPayload | null | undefined,
): data is PendingApprovalPayload & {
  status: "pending";
  approvalId: string;
  expiresAt: string;
} {
  return extractPendingApproval(data) !== null;
}