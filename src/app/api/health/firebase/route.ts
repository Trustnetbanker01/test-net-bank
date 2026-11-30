import { firebaseServiceAccountConfigured } from "@/lib/firebase-service-account";
import { firebaseServerConfig } from "@/lib/firebase";
import { sameOrigin } from "@/lib/request-guard";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!sameOrigin(request)) {
    return Response.json({ error: "forbidden" }, { status: 403 });
  }
  const config = firebaseServerConfig();
  const serverOk = firebaseServiceAccountConfigured();
  return Response.json(
    {
      projectId: config.projectId,
      authDomain: config.authDomain,
      clientConfigured: Boolean(config.apiKey && config.appId),
      serverFirestore: serverOk ? "service-account" : "not-configured",
      deskStorage: "firestore-only",
      productionReady: serverOk && Boolean(config.apiKey && config.appId),
      ...(serverOk
        ? {}
        : {
            setup: {
              vercel:
                "Set FIREBASE_SERVICE_ACCOUNT in Vercel → Settings → Environment Variables to the full service-account JSON (or base64 JSON). On Vercel the server cannot read local key files.",
              firebaseAuth:
                "Firebase Console → Authentication → Settings → Authorized domains: add your *.vercel.app host and custom domain.",
              firestoreRules:
                "Deploy firestore.rules (firebase deploy --only firestore:rules) so clients cannot read desks/presentation directly.",
            },
          }),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}