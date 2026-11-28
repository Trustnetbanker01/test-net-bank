"use client";

import { useEffect } from "react";
import { useDesk } from "@/components/desk-provider";

/** Keeps home desks in sync when other tabs publish to Firestore. */
export function DashboardLiveSync() {
  const { refresh } = useDesk();
  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [refresh]);
  return null;
}