import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import "server-only";

import type { BankState } from "@/lib/bank";

type DeskRecord = { revision: number; state: BankState };
import { firebaseServiceAccountConfigured } from "@/lib/firebase-service-account";

const DESK_FILE = path.join(process.cwd(), "data", "desk.json");

export function localDeskFileEnabled() {
  if (process.env.TRUST_DESK_LOCAL_FILE === "0") return false;
  if (process.env.TRUST_DESK_LOCAL_FILE === "1") return true;
  return process.env.NODE_ENV !== "production" && !firebaseServiceAccountConfigured();
}

export async function readLocalDeskFile(): Promise<DeskRecord | null> {
  try {
    const raw = await readFile(DESK_FILE, "utf8");
    const parsed = JSON.parse(raw) as DeskRecord;
    if (!parsed?.state?.users || !Array.isArray(parsed.state.users)) return null;
    if (typeof parsed.revision !== "number") return null;
    return parsed;
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code === "ENOENT") return null;
    throw error;
  }
}

export async function writeLocalDeskFile(desk: DeskRecord) {
  await mkdir(path.dirname(DESK_FILE), { recursive: true });
  await writeFile(DESK_FILE, JSON.stringify(desk, null, 2), "utf8");
}