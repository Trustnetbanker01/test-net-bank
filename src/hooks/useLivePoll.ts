"use client";

import { useEffect, useRef } from "react";

/** Calls `fn` on an interval while the tab is visible; runs once immediately when enabled. */
export function useLivePoll(fn: () => void, intervalMs = 12_000, enabled = true) {
  const fnRef = useRef(fn);
  fnRef.current = fn;

  useEffect(() => {
    if (!enabled) return;

    const run = () => {
      if (typeof document !== "undefined" && document.hidden) return;
      fnRef.current();
    };

    run();
    const id = window.setInterval(run, intervalMs);
    const onVis = () => {
      if (!document.hidden) run();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [intervalMs, enabled]);
}