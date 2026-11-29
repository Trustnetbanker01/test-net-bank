"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";

const TOAST_EVENT = "bw-toast";

export type ToastDetail =
  | string
  | {
      title: string;
      body?: string;
      href?: string;
    };

type ToastPayload = {
  title: string;
  body?: string;
  href?: string;
};

function normalize(detail: ToastDetail): ToastPayload {
  if (typeof detail === "string") return { title: detail };
  return detail;
}

export function toast(detail: ToastDetail) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<ToastDetail>(TOAST_EVENT, { detail }));
}

export function Toaster() {
  const router = useRouter();
  const [payload, setPayload] = useState<ToastPayload | null>(null);
  const [visible, setVisible] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    let hideTimer = 0;
    let clearTimer = 0;
    const onToast = (event: Event) => {
      const next = (event as CustomEvent<ToastDetail>).detail;
      if (!next) return;
      window.clearTimeout(hideTimer);
      window.clearTimeout(clearTimer);
      setPayload(normalize(next));
      requestAnimationFrame(() => setVisible(true));
      hideTimer = window.setTimeout(() => setVisible(false), 4200);
      clearTimer = window.setTimeout(() => setPayload(null), 4600);
    };
    window.addEventListener(TOAST_EVENT, onToast);
    return () => {
      window.removeEventListener(TOAST_EVENT, onToast);
      window.clearTimeout(hideTimer);
      window.clearTimeout(clearTimer);
    };
  }, []);

  const open = useCallback(() => {
    if (!payload?.href) return;
    setVisible(false);
    router.push(payload.href);
  }, [payload, router]);

  if (!mounted || !payload) return null;

  const clickable = Boolean(payload.href);

  return createPortal(
    <div
      className={cn(
        "trust-glass-toast",
        visible && "trust-glass-toast--show",
        clickable && "trust-glass-toast--clickable",
      )}
      role="status"
      aria-live="polite"
    >
      {clickable ? (
        <button type="button" className="trust-glass-toast__hit" onClick={open}>
          <ToastBody payload={payload} />
        </button>
      ) : (
        <ToastBody payload={payload} />
      )}
    </div>,
    document.body,
  );
}

function ToastBody({ payload }: { payload: ToastPayload }) {
  if (!payload.body) {
    return <p className="trust-glass-toast__message">{payload.title}</p>;
  }
  return (
    <div className="trust-glass-toast__stack">
      <p className="trust-glass-toast__title">{payload.title}</p>
      <p className="trust-glass-toast__body">{payload.body}</p>
    </div>
  );
}