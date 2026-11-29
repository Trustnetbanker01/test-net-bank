import { firebaseServiceAccountConfigured } from "@/lib/firebase-service-account";
import { publicFirebaseConfig } from "@/lib/firebase-public";
import { sameOrigin } from "@/lib/request-guard";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!sameOrigin(request)) {
    return Response.json({ error: "forbidden" }, { status: 403 });
  }
  return Response.json(
    {
      projectId: publicFirebaseConfig.projectId,
      clientConfigured: Boolean(publicFirebaseConfig.apiKey && publicFirebaseConfig.appId),
      serverFirestore: firebaseServiceAccountConfigured() ? "service-account" : "not-configured",
      deskStorage: "firestore-only",
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}