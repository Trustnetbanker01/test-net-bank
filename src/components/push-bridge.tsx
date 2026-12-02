"use client";

import { useEffect, useRef } from "react";
import { useSession } from "@/components/session";
import { useI18n } from "@/i18n/provider";
import {
  alertsOf,
  displayNoteBody,
  displayTxTitle,
  loadBank,
  noteIsQuiet,
  noteMoveDirection,
  notesFor,
  subscribeBank,
  userByEmail,
} from "@/lib/bank";
import { alertedNotes, markNotesAlerted } from "@/lib/notice-toast-seen";
import { toast } from "@/components/toast";
import { bindFirebasePush } from "@/lib/firebase-push";
import {
  noteAllowsPush,
  pushStatus,
  registerPushWorker,
  showPush,
} from "@/lib/push";
import { noteOpenHref } from "@/lib/receipt";
import { stateNeedsOpen } from "@/lib/vault-client";

export function PushBridge() {
  const { session } = useSession();
  const { t } = useI18n();
  const tRef = useRef(t);
  tRef.current = t;
  const bootstrapped = useRef(false);

  useEffect(() => {
    if (pushStatus() !== "on") return;
    registerPushWorker().catch(() => undefined);
    const state = loadBank();
    const user = session ? userByEmail(state, session.email) : null;
    if (user) void bindFirebasePush(user.id).catch(() => undefined);
  }, [session]);

  useEffect(() => {
    bootstrapped.current = false;
    const read = () => {
      const state = loadBank();
      const user = session ? userByEmail(state, session.email) : null;
      const notes = user ? notesFor(state, user.id) : [];

      if (!session || !user) return;

      if (!bootstrapped.current) {
        if (stateNeedsOpen(state)) return;
        bootstrapped.current = true;
        markNotesAlerted(user.id, notes.map((note) => note.id));
        return;
      }

      const alerted = alertedNotes(user.id);
      const fresh = notes.filter(
        (note) =>
          !note.read &&
          !alerted.has(note.id) &&
          !noteIsQuiet(note.id),
      );
      if (fresh.length === 0) return;

      const translate = tRef.current;
      const alerts = alertsOf(user);
      const visible =
        typeof document !== "undefined" &&
        document.visibilityState === "visible";
      const toasted: string[] = [];
      for (const note of fresh) {
        if (alerts && !noteAllowsPush(note, alerts)) continue;
        const direction = noteMoveDirection(note, state.txs);
        const title = translate(displayTxTitle(note.title, direction));
        const body = translate(displayNoteBody(note.body, direction));
        const href = noteOpenHref(state, note, {
          id: user.id,
          role: user.role,
        });
        if (visible) {
          toast({ title, body, href });
        } else if (pushStatus() === "on") {
          showPush(title, body, note.id, href).catch(() => undefined);
        }
        toasted.push(note.id);
      }
      if (toasted.length) markNotesAlerted(user.id, toasted);
    };
    read();
    return subscribeBank(read);
  }, [session]);

  return null;
}