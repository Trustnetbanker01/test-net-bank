/**
 * Copy a Firebase Admin key to ~/.config/trust-net-bank/ (mode 600) and point .env.local at it.
 * Never commits the key; do not set FIREBASE_SERVICE_ACCOUNT inline.
 *
 *   pnpm run firebase:install-key -- ~/Downloads/trust-net-bank-*.json
 */
import { chmodSync, copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";

const PROJECT_ID = "trust-net-bank";
const SECURE_DIR = path.join(os.homedir(), ".config", "trust-net-bank");
const SECURE_FILE = path.join(SECURE_DIR, "firebase-service-account.json");

function usage() {
  console.error("Usage: pnpm run firebase:install-key -- /path/to/downloaded-key.json");
  process.exit(1);
}

function parseServiceAccount(file: string) {
  const raw = readFileSync(file, "utf8");
  const json = JSON.parse(raw) as { project_id?: string; client_email?: string; private_key?: string };
  if (!json.project_id || !json.client_email || !json.private_key) {
    throw new Error("File does not look like a Firebase service account JSON.");
  }
  return json;
}

function upsertEnvLocal(securePath: string) {
  const envPath = path.join(process.cwd(), ".env.local");
  const lines = existsSync(envPath) ? readFileSync(envPath, "utf8").split(/\r?\n/) : [];
  const keys = new Map<string, string>();
  const passthrough: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) {
      passthrough.push(line);
      continue;
    }
    const eq = trimmed.indexOf("=");
    if (eq < 0) {
      passthrough.push(line);
      continue;
    }
    const key = trimmed.slice(0, eq).trim();
    const value = trimmed.slice(eq + 1);
    if (key === "FIREBASE_SERVICE_ACCOUNT") continue;
    keys.set(key, value);
  }

  keys.set("FIREBASE_SERVICE_ACCOUNT_PATH", securePath);

  const ordered = [...keys.entries()].sort(([a], [b]) => a.localeCompare(b));
  const block = ordered.map(([k, v]) => `${k}=${v}`).join("\n");
  const body = passthrough.filter((l) => l.trim() !== "").join("\n");
  writeFileSync(envPath, body ? `${body}\n\n${block}\n` : `${block}\n`, { mode: 0o600 });
}

function main() {
  const args = process.argv.slice(2).filter((a) => a !== "--");
  const src = args[0];
  if (!src) usage();

  const resolved = path.resolve(src);
  if (!existsSync(resolved)) {
    console.error(`File not found: ${resolved}`);
    process.exit(1);
  }

  const account = parseServiceAccount(resolved);
  if (account.project_id !== PROJECT_ID) {
    console.error(`Wrong project_id "${account.project_id}" — expected "${PROJECT_ID}".`);
    process.exit(1);
  }

  mkdirSync(SECURE_DIR, { recursive: true, mode: 0o700 });
  copyFileSync(resolved, SECURE_FILE);
  chmodSync(SECURE_FILE, 0o600);

  upsertEnvLocal(SECURE_FILE);

  console.log(`Service account stored at ${SECURE_FILE} (permissions 600).`);
  console.log(`.env.local updated: FIREBASE_SERVICE_ACCOUNT_PATH`);
  console.log("Restart the dev server, then: pnpm run desk:sync-firestore");
}

main();