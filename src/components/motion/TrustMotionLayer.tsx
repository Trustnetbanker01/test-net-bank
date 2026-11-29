"use client";

import { useEffect } from "react";

let burstId = 0;

/**
 * Pointer spotlight (CSS vars) + short-lived click shockwaves. Respects reduced motion.
 */
export function TrustMotionLayer() {
  useEffect(() => {
    const root = document.documentElement;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    let raf = 0;
    let lastX = "50%";
    let lastY = "40%";

    const onMove = (event: PointerEvent) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        lastX = `${event.clientX}px`;
        lastY = `${event.clientY}px`;
        root.style.setProperty("--trust-spot-x", lastX);
        root.style.setProperty("--trust-spot-y", lastY);
      });
    };

    const onClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable='true']")) return;
      const layer = document.getElementById("trust-click-bursts");
      if (!layer) return;
      const span = document.createElement("span");
      span.className = "trust-click-burst";
      span.style.left = `${event.clientX}px`;
      span.style.top = `${event.clientY}px`;
      span.setAttribute("data-id", String(++burstId));
      layer.appendChild(span);
      window.setTimeout(() => span.remove(), 720);
    };

    root.style.setProperty("--trust-spot-x", lastX);
    root.style.setProperty("--trust-spot-y", lastY);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("click", onClick, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("click", onClick);
    };
  }, []);

  return <div id="trust-click-bursts" className="trust-click-burst-root" aria-hidden />;
}