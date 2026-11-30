import { firebaseServiceAccountConfigured } from "@/lib/firebase-service-account";
import { firebaseServerConfig } from "@/lib/firebase";
import { sameOrigin } from "@/lib/request-guard";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!sameOrigin(request)) {
    return Response.json({ error: "forbidden" }, { status: 403 });
  }
  const config = firebaseServerConfig();
  return Response.json(
    {
      projectId: config.projectId,
      authDomain: config.authDomain,
      clientConfigured: Boolean(config.apiKey && config.appId),
      serverFirestore: firebaseServiceAccountConfigured() ? "service-account" : "not-configured",
      deskStorage: "firestore-only",
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}