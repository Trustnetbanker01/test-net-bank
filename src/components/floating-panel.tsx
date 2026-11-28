"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";

export type FloatingBox = {
  top: number;
  left: number;
  width: number;
  maxHeight: number;
  up: boolean;
};

/** Keeps a dropdown inside the viewport on phones and desktops. */
export function placeFloatingPanel(
  anchor: DOMRect,
  opts?: { width?: number; gap?: number; minHeight?: number },
): FloatingBox {
  const gap = opts?.gap ?? 4;
  const minHeight = opts?.minHeight ?? 160;
  const vw = document.documentElement.clientWidth;
  const vh = window.innerHeight;
  const width = Math.min(opts?.width ?? Math.max(anchor.width, 280), vw - 16);
  const left = Math.min(Math.max(8, anchor.left), Math.max(8, vw - width - 8));
  const below = vh - anchor.bottom - gap - 8;
  const above = anchor.top - gap - 8;
  const up = below < minHeight && above > below;
  const maxHeight = Math.max(120, Math.min(up ? above : below, Math.min(vh * 0.55, 24 * 16)));
  const top = up ? Math.max(8, anchor.top - gap - maxHeight) : anchor.bottom + gap;
  return { top, left, width, maxHeight, up };
}

export function FloatingPanel({
  open,
  anchorRef,
  onClose,
  className,
  children,
  width,
  role = "presentation",
  id,
  label,
}: {
  open: boolean;
  anchorRef: RefObject<HTMLElement | null>;
  onClose: () => void;
  className?: string;
  children: ReactNode;
  width?: number;
  role?: string;
  id?: string;
  label?: string;
}) {
  const [box, setBox] = useState<FloatingBox | null>(null);
  const [ready, setReady] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!open) {
      setBox(null);
      return;
    }
    const place = () => {
      const el = anchorRef.current;
      if (!el) return;
      setBox(placeFloatingPanel(el.getBoundingClientRect(), { width }));
    };
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open, anchorRef, width]);

  useEffect(() => {
    setReady(typeof document !== "undefined");
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node;
      if (anchorRef.current?.contains(target) || panelRef.current?.contains(target)) return;
      onClose();
    };
    const timer = window.setTimeout(() => {
      window.addEventListener("pointerdown", onPointer);
    }, 0);
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [open, onClose, anchorRef]);

  if (!open || !ready || !box) return null;

  return createPortal(
    <div
      ref={panelRef}
      id={id}
      role={role}
      aria-label={label}
      className={`${className ?? ""}${box.up ? " is-up" : ""}`.trim()}
      style={{
        position: "fixed",
        top: box.top,
        left: box.left,
        width: box.width,
        maxHeight: box.maxHeight,
        zIndex: 80,
      }}
    >
      {children}
    </div>,
    document.body,
  );
}
