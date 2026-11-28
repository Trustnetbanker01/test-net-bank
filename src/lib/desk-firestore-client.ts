"use client";

import { doc, onSnapshot } from "firebase/firestore";
import { firebaseDb } from "@/lib/firebase";
import { userDeskDocId } from "@/lib/desk-firestore-ids";
import type { DeskSnapshot } from "@/lib/desk-types";

function isDeskSnapshot(value: unknown): value is DeskSnapshot {
  if (!value || typeof value !== "object") return false;
  const row = value as DeskSnapshot;
  return Boolean(row.user?.id && Array.isArray(row.accounts) && typeof row.at === "number");
}

export function subscribeUserDesk(userId: string, onDesk: (desk: DeskSnapshot) => void) {
  const db = firebaseDb();
  if (!db) return () => {};
  const ref = doc(db, "desks", userDeskDocId(userId));
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) return;
      const raw = snap.get("snapshot");
      if (isDeskSnapshot(raw)) onDesk(raw);
    },
    () => undefined,
  );
}