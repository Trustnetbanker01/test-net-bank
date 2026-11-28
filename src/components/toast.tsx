"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";

const TOAST_EVENT = "bw-toast";

export function toast(message: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(TOAST_EVENT, { detail: message }));
}

export function Toaster() {
  const [message, setMessage] = useState("");
  const [visible, setVisible] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    let hideTimer = 0;
    let clearTimer = 0;
    const onToast = (event: Event) => {
      const next = (event as CustomEvent<string>).detail;
      if (!next) return;
      window.clearTimeout(hideTimer);
      window.clearTimeout(clearTimer);
      setMessage(next);
      requestAnimationFrame(() => setVisible(true));
      hideTimer = window.setTimeout(() => setVisible(false), 3600);
      clearTimer = window.setTimeout(() => setMessage(""), 4000);
    };
    window.addEventListener(TOAST_EVENT, onToast);
    return () => {
      window.removeEventListener(TOAST_EVENT, onToast);
      window.clearTimeout(hideTimer);
      window.clearTimeout(clearTimer);
    };
  }, []);

  if (!mounted || !message) return null;

  return createPortal(
    <div
      className={cn("trust-glass-toast", visible && "trust-glass-toast--show")}
      role="status"
      aria-live="polite"
    >
      <p className="trust-glass-toast__message">{message}</p>
    </div>,
    document.body,
  );
}