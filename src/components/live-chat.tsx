"use client";

import { useEffect } from "react";
import { useSession } from "@/components/session";
import { ensureTawkScript } from "@/lib/tawk-loader";

type TawkApi = {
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

/** Tawk's green launcher sits on top of the in-app chat button. Keep it hidden. */
function hideTawkLauncher() {
  const frame = document.querySelector("#min-widget iframe");
  if (!(frame instanceof HTMLIFrameElement)) return;
  if (frame.style.display === "none" && frame.style.getPropertyPriority("display") === "important") return;
  frame.style.setProperty("display", "none", "important");
  frame.style.setProperty("visibility", "hidden", "important");
  frame.style.setProperty("pointer-events", "none", "important");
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
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["style"],
    });
    return () => observer.disconnect();
  }, []);

  return null;
}