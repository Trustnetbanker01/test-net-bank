import { bindFirebasePush } from "@/lib/firebase-push";
import { disablePush, enablePush, type PushStatus } from "@/lib/push";

export async function subscribePushAlerts(
  userId: string,
): Promise<{ status: PushStatus; error?: string }> {
  const next = await enablePush();
  if (next !== "on") return { status: next };
  try {
    await bindFirebasePush(userId);
    return { status: "on" };
  } catch {
    disablePush();
    return { status: "off", error: "Alerts could not be turned on. Try again." };
  }
}