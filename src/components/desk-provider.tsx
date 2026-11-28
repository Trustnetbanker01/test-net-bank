"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { loadBank, subscribeBank } from "@/lib/bank";
import { deskSnapshotFromBank } from "@/lib/desk-bank-snapshot";
import type { DeskSnapshot } from "@/lib/desk-types";

type DeskContextValue = {
  desk: DeskSnapshot | null;
  loading: boolean;
  refresh: () => Promise<void>;
};

const DeskContext = createContext<DeskContextValue | null>(null);

export function DeskProvider({ userId, children }: { userId: string; children: ReactNode }) {
  const [desk, setDesk] = useState<DeskSnapshot | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const state = loadBank();
    const user = state.users.find((item) => item.id === userId);
    if (user) setDesk(deskSnapshotFromBank(state, user));
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    setLoading(true);
    void refresh();
    const unsubBank = subscribeBank(() => void refresh());
    const onFocus = () => void refresh();
    window.addEventListener("focus", onFocus);
    const timer = window.setInterval(() => void refresh(), 8_000);
    return () => {
      unsubBank();
      window.removeEventListener("focus", onFocus);
      window.clearInterval(timer);
    };
  }, [userId, refresh]);

  const value = useMemo(() => ({ desk, loading, refresh }), [desk, loading, refresh]);

  return <DeskContext.Provider value={value}>{children}</DeskContext.Provider>;
}

export function useDesk() {
  const ctx = useContext(DeskContext);
  return (
    ctx ?? {
      desk: null,
      loading: true,
      refresh: async () => {},
    }
  );
}