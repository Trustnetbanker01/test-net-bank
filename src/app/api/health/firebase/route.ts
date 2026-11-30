import { firebaseServiceAccountConfigured } from "@/lib/firebase-service-account";
import { firebaseServerConfig } from "@/lib/firebase";
import { sameOrigin } from "@/lib/request-guard";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!sameOrigin(request)) {
    return Response.json({ error: "forbidden" }, { status: 403 });
  }
  const config = firebaseServerConfig();
  const clientOk = Boolean(config.apiKey && config.appId);
  const serverOk = firebaseServiceAccountConfigured();
  return Response.json(
    {
      projectId: config.projectId,
      authDomain: config.authDomain,
      clientConfigured: clientOk,
      serverFirestore: serverOk ? "service-account" : "optional",
      deskStorage: "firestore",
      productionReady: clientOk,
      setup: {
        firebaseAuth:
          "Firebase Console → Authentication → Authorized domains: add your Vercel host.",
        firestoreRules: "Deploy firestore.rules (firebase deploy --only firestore:rules).",
      },
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}