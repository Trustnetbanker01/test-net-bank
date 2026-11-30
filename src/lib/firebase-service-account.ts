import { readFileSync, existsSync } from "node:fs";
import os from "node:os";
import path from "node:path";

import "server-only";

export type FirebaseServiceAccount = {
  client_email: string;
  private_key: string;
  project_id: string;
};

function normalizePrivateKey(key: string) {
  const trimmed = key.trim();
  if (trimmed.includes("\\n")) return trimmed.replace(/\\n/g, "\n");
  return trimmed;
}

function parseAccountJson(raw: string): FirebaseServiceAccount | null {
  try {
    const json = raw.trim().startsWith("{")
      ? raw
      : Buffer.from(raw, "base64").toString("utf8");
    const parsed = JSON.parse(json) as Partial<FirebaseServiceAccount>;
    if (!parsed.client_email || !parsed.private_key || !parsed.project_id)
      return null;
    return {
      client_email: parsed.client_email.trim(),
      private_key: normalizePrivateKey(parsed.private_key),
      project_id: parsed.project_id.trim(),
    };
  } catch {
    return null;
  }
}

function isServerlessHost() {
  return process.env.VERCEL === "1" || Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME);
}

function readAccountFile(filePath: string): FirebaseServiceAccount | null {
  try {
    const resolved = path.isAbsolute(filePath)
      ? filePath
      : path.join(/* turbopackIgnore: true */ process.cwd(), filePath);
    if (!existsSync(resolved)) return null;
    return parseAccountJson(readFileSync(resolved, "utf8"));
  } catch {
    return null;
  }
}

let cached: FirebaseServiceAccount | null | undefined;

/** Firebase Admin / Firestore server access (env, path, or local JSON file). */
export function loadFirebaseServiceAccount(): FirebaseServiceAccount | null {
  if (cached !== undefined) return cached;

  const inline = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (inline?.trim()) {
    cached = parseAccountJson(inline);
    return cached;
  }

  const pathEnv =
    process.env.FIREBASE_SERVICE_ACCOUNT_PATH?.trim() ||
    process.env.GOOGLE_APPLICATION_CREDENTIALS?.trim();
  if (pathEnv && !isServerlessHost()) {
    cached = readAccountFile(pathEnv);
    if (cached) return cached;
  }

  if (!isServerlessHost()) {
    const secureDefault = path.join(
      os.homedir(),
      ".config",
      "trust-net-bank",
      "firebase-service-account.json",
    );
    if (existsSync(secureDefault)) {
      cached = readAccountFile(secureDefault);
      if (cached) return cached;
    }

    for (const candidate of [
      "firebase-service-account.json",
      "service-account.json",
      "trust-net-bank-firebase-adminsdk.json",
    ]) {
      const hit = readAccountFile(candidate);
      if (hit) {
        cached = hit;
        return cached;
      }
    }
  }

  cached = null;
  return null;
}

export function firebaseServiceAccountConfigured() {
  return loadFirebaseServiceAccount() !== null;
}
