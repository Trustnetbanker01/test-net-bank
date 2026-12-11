"use client";

import { useEffect } from "react";
import { useSession } from "@/components/session";
import { ensureTawkHost, ensureTawkScript } from "@/lib/tawk-loader";

type TawkApi = {
  embedded?: string;
  maximize?: () => void;
  showWidget?: () => void;
  hideWidget?: () => void;
  setAttributes?: (attrs: Record<string, string>, callback?: (error: unknown) => void) => void;
  addTags?: (tags: string[], callback?: (error: unknown) => void) => void;
  onLoad?: () => void;
  onChatMinimized?: () => void;
};

declare global {
  interface Window {
    Tawk_API?: TawkApi;
    Tawk_LoadStart?: Date;
  }
}

let pendingOpen = false;
let chatOpen = false;

function api() {
  window.Tawk_API = window.Tawk_API || {};
  return window.Tawk_API;
}

const TAWK_LAUNCHERS = ["min-widget", "chat-bubble", "message-preview", "branding-widget"];

function conceal(el: HTMLElement) {
  if (
    el.style.display === "none" &&
    el.style.visibility === "hidden" &&
    el.style.getPropertyPriority("display") === "important"
  ) {
    return;
  }
  el.style.setProperty("display", "none", "important");
  el.style.setProperty("visibility", "hidden", "important");
  el.style.setProperty("opacity", "0", "important");
  el.style.setProperty("pointer-events", "none", "important");
  el.style.setProperty("width", "0", "important");
  el.style.setProperty("height", "0", "important");
}

/** Shows the embedded panel only after Tawk has drawn the chat inside it. */
function syncChatPanel() {
  const host = document.getElementById("tawk-host");
  const embedded = !!host?.querySelector("iframe");
  document.body.classList.toggle("tawk-chat-active", chatOpen && embedded);
}

function revealChat(chat: TawkApi) {
  chatOpen = true;
  chat.showWidget?.();
  chat.maximize?.();
  hideTawkLauncher();
  syncChatPanel();
}

/** Tawk's green launcher sits beside the in-app chat button. Keep that bubble hidden. */
function hideTawkLauncher() {
  for (const id of TAWK_LAUNCHERS) {
    const root = document.getElementById(id);
    if (!root) continue;
    conceal(root);
    root.querySelectorAll("iframe").forEach((frame) => {
      if (frame instanceof HTMLElement) conceal(frame);
    });
  }
}

function wireTawkHandlers(chat: TawkApi, sessionEmail?: string) {
  const identify = () => {
    const attrs: Record<string, string> = { product: "TrustNet Bank" };
    if (sessionEmail) attrs.email = sessionEmail;
    chat.setAttributes?.(attrs, () => {});
    chat.addTags?.(["trustnet-bank"], () => {});
  };
  chat.onLoad = () => {
    hideTawkLauncher();
    identify();
    chat.onChatMinimized = () => {
      chatOpen = false;
      chat.hideWidget?.();
      hideTawkLauncher();
      syncChatPanel();
    };
    if (pendingOpen) {
      pendingOpen = false;
      revealChat(chat);
    }
  };
  identify();
}

export function openLiveChat() {
  chatOpen = true;
  ensureTawkHost();
  void ensureTawkScript().then(() => {
    const chat = api();
    wireTawkHandlers(chat);
    if (!chat.maximize) {
      pendingOpen = true;
      return;
    }
    revealChat(chat);
  });
}

export function LiveChat() {
  const { session } = useSession();

  useEffect(() => {
    if (!document.getElementById("tawk-embed")) return;
    wireTawkHandlers(api(), session?.email);
    hideTawkLauncher();
  }, [session?.email]);

  useEffect(() => {
    hideTawkLauncher();
    syncChatPanel();
    const observer = new MutationObserver(() => {
      hideTawkLauncher();
      syncChatPanel();
    });
    observer.observe(document.body, { childList: true, subtree: true });
    const timer = window.setInterval(hideTawkLauncher, 400);
    return () => {
      observer.disconnect();
      window.clearInterval(timer);
    };
  }, []);

  return null;
}