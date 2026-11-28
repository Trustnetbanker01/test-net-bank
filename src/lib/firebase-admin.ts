import "server-only";

import admin from "firebase-admin";
import { loadFirebaseServiceAccount } from "@/lib/firebase-service-account";

function ensureAdminApp() {
  const account = loadFirebaseServiceAccount();
  if (!account) return null;
  if (!admin.apps.length) {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: account.project_id,
        clientEmail: account.client_email,
        privateKey: account.private_key,
      }),
    });
  }
  return account;
}

export function adminFirestoreConfigured() {
  return loadFirebaseServiceAccount() !== null;
}

export function adminDb() {
  if (!ensureAdminApp()) return null;
  return admin.firestore();
}