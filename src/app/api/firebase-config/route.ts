import { firebaseServerConfig } from "@/lib/firebase";

export const dynamic = "force-dynamic";

export function GET() {
  const config = firebaseServerConfig();
  const body = `self.FIREBASE_WEB_CONFIG=${JSON.stringify(config)};`;
  return new Response(body, {
    headers: {
      "Content-Type": "application/javascript; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
