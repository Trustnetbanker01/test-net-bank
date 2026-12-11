"use client";

import { useEffect } from "react";
import { useSession } from "@/components/session";
import { ensureTawkScript } from "@/lib/tawk-loader";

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
    chat.hideWidget?.();
    hideTawkLauncher();
    identify();
    chat.onChatMinimized = () => {
      chat.hideWidget?.();
      hideTawkLauncher();
      document.body.classList.remove("tawk-chat-active");
    };
    if (pendingOpen) {
      pendingOpen = false;
      chat.showWidget?.();
      chat.maximize?.();
      hideTawkLauncher();
      document.body.classList.add("tawk-chat-active");
    }
  };
  identify();
}

export function openLiveChat() {
  document.getElementById("tawk-host")?.remove();
  void ensureTawkScript().then(() => {
    const chat = api();
    wireTawkHandlers(chat);
    if (!chat.maximize) {
      pendingOpen = true;
      return;
    }
    chat.showWidget?.();
    chat.maximize();
    hideTawkLauncher();
    document.body.classList.add("tawk-chat-active");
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
    const observer = new MutationObserver(() => hideTawkLauncher());
    observer.observe(document.body, { childList: true, subtree: true });
    const timer = window.setInterval(hideTawkLauncher, 400);
    return () => {
      observer.disconnect();
      window.clearInterval(timer);
    };
  }, []);

  return null;
}
