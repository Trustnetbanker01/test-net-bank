/**
 * One-time upload of data/desk.json → Firestore desks/presentation.
 * Requires firebase-service-account.json or FIREBASE_SERVICE_ACCOUNT in .env.local.
 *
 *   pnpm run desk:sync-firestore
 */
import { readFileSync, existsSync } from "node:fs";
import os from "node:os";
import path from "node:path";

import admin from "firebase-admin";

import type { BankState } from "../src/lib/bank";

function loadDotenvLocal() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!existsSync(envPath)) return;
  for (const line of readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq < 0) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) process.env[key] = value;
  }
}

function loadServiceAccount() {
  loadDotenvLocal();

  const inline = process.env.FIREBASE_SERVICE_ACCOUNT?.trim();
  if (inline) return JSON.parse(inline) as admin.ServiceAccount;

  const pathEnv =
    process.env.FIREBASE_SERVICE_ACCOUNT_PATH?.trim() ||
    process.env.GOOGLE_APPLICATION_CREDENTIALS?.trim();
  if (pathEnv) {
    const resolved = path.isAbsolute(pathEnv) ? pathEnv : path.join(process.cwd(), pathEnv);
    return JSON.parse(readFileSync(resolved, "utf8")) as admin.ServiceAccount;
  }

  const secure = path.join(
    os.homedir(),
    ".config",
    "trust-net-bank",
    "firebase-service-account.json",
  );
  if (existsSync(secure)) {
    return JSON.parse(readFileSync(secure, "utf8")) as admin.ServiceAccount;
  }

  for (const name of ["firebase-service-account.json", "service-account.json"]) {
    const file = path.join(process.cwd(), name);
    if (existsSync(file)) {
      return JSON.parse(readFileSync(file, "utf8")) as admin.ServiceAccount;
    }
  }

  throw new Error(
    "No service account found. Save the key from Firebase Console as firebase-service-account.json or set FIREBASE_SERVICE_ACCOUNT."
  );
}

function readLocalDesk(): { revision: number; state: BankState } {
  const file = path.join(process.cwd(), "data", "desk.json");
  if (!existsSync(file)) throw new Error(`Missing ${file}`);
  const raw = JSON.parse(readFileSync(file, "utf8")) as {
    revision?: number;
    state?: BankState;
    users?: unknown;
    bwRevision?: number;
  };
  if (raw.state?.users) {
    const revision = typeof raw.revision === "number" ? raw.revision : 0;
    return { revision, state: raw.state };
  }
  if (Array.isArray(raw.users)) {
    const revision = typeof raw.bwRevision === "number" ? raw.bwRevision : 0;
    const { bwRevision: _r, ...state } = raw as BankState & { bwRevision?: number };
    return { revision, state: state as BankState };
  }
  throw new Error("desk.json shape not recognized");
}

async function main() {
  const account = loadServiceAccount();
  if (!admin.apps.length) {
    admin.initializeApp({ credential: admin.credential.cert(account) });
  }
  const { revision, state } = readLocalDesk();
  const payload = { ...(state as Record<string, unknown>), bwRevision: revision };
  await admin.firestore().doc("desks/presentation").set(payload, { merge: true });
  const projectId =
    (account as { projectId?: string; project_id?: string }).projectId ??
    (account as { project_id?: string }).project_id;
  console.log(`Uploaded desks/presentation (revision ${revision}) to project ${projectId}.`);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});