"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Glyph } from "@/components/glyph";
import { useSession } from "@/components/session";
import { useI18n } from "@/i18n/provider";
import { displayNoteBody, displayTxTitle, loadBank, markNote, noteIsQuiet, noteMoveDirection, notesFor, subscribeBank, userByEmail, type BankNote } from "@/lib/bank";
import { alertedNotes, markNotesAlerted } from "@/lib/notice-toast-seen";
import { noteOpenHref } from "@/lib/receipt";
import { stateNeedsOpen } from "@/lib/vault-client";

function viewerForInbox(email: string | undefined) {
  if (!email) return null;
  const state = loadBank();
  const user = userByEmail(state, email);
  return user ? { id: user.id, role: user.role } : null;
}

export function Inbox() {
  const pathname = usePathname();
  const { session } = useSession();
  const { t } = useI18n();
  const bootstrapped = useRef(false);
  const [notes, setNotes] = useState<BankNote[]>([]);
  const [userId, setUserId] = useState("");
  const [live, setLive] = useState<BankNote[]>([]);
  const onScreen = pathname === "/dashboard/notifications" || pathname.startsWith("/dashboard/notifications/");

  useEffect(() => {
    bootstrapped.current = false;
    const read = () => {
      if (!session) {
        setNotes([]);
        setUserId("");
        return;
      }
      const state = loadBank();
      const user = userByEmail(state, session.email);
      if (!user) {
        setNotes([]);
        setUserId("");
        return;
      }
      const mine = notesFor(state, user.id);
      setNotes(mine);
      setUserId(user.id);

      if (!bootstrapped.current) {
        if (stateNeedsOpen(state)) return;
        bootstrapped.current = true;
        markNotesAlerted(user.id, mine.map((note) => note.id));
        return;
      }

      const alerted = alertedNotes(user.id);
      const fresh = mine.filter(
        (note) => !note.read && !alerted.has(note.id) && !noteIsQuiet(note.id),
      );
      if (fresh.length === 0) return;
      markNotesAlerted(user.id, fresh.map((note) => note.id));
      setLive((current) => [...fresh, ...current].slice(0, 3));
    };
    read();
    return subscribeBank(read);
  }, [session]);

  useEffect(() => {
    if (live.length === 0) return;
    const timer = window.setTimeout(() => setLive((current) => current.slice(0, -1)), 8000);
    return () => window.clearTimeout(timer);
  }, [live]);

  useEffect(() => {
    const bar = document.querySelector(".app-bar");
    if (!(bar instanceof HTMLElement)) return;
    const place = () => {
      const bottom = bar.getBoundingClientRect().bottom;
      document.documentElement.style.setProperty("--inbox-live-top", `${Math.round(bottom + 8)}px`);
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(bar);
    window.addEventListener("resize", place);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", place);
    };
  }, []);

  const unread = notes.filter((note) => !note.read).length;

  function dismiss(id: string) {
    setLive((current) => current.filter((note) => note.id !== id));
  }

  function openNote(id: string) {
    if (userId) markNote(id, true);
    dismiss(id);
  }

  return (
    <div className="inbox">
      <Link
        href="/dashboard/notifications"
        className="text-button app-bell"
        aria-current={onScreen ? "page" : undefined}
        aria-label={unread > 0 ? `${t("Notifications")}, ${unread}` : t("Notifications")}
      >
        <span className="app-bell-icon">
          <Glyph name="bell" />
          {unread > 0 ? <span className="app-count">{unread}</span> : null}
        </span>
        <span className="app-bell-label">{t("Notifications")}</span>
      </Link>
      {live.length > 0 ? (
        <div className="inbox-live" aria-live="polite">
          {live.map((note) => {
            const desk = loadBank();
            const direction = noteMoveDirection(note, desk.txs);
            return (
            <article key={note.id}>
              <Link
                href={noteOpenHref(desk, note, viewerForInbox(session?.email))}
                onClick={() => openNote(note.id)}
              >
                <strong>{t(displayTxTitle(note.title, direction))}</strong>
                <span>{t(displayNoteBody(note.body, direction))}</span>
              </Link>
              <button type="button" className="text-button" onClick={() => dismiss(note.id)}>
                {t("Close")}
              </button>
            </article>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}