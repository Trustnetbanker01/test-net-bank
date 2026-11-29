"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useLivePoll } from "@/hooks/useLivePoll";

export type LivePulse = {
  at: number;
  unread: number;
  totalUsers: number;
  activeUsers: number;
  pendingTransfers: number;
  serviceBalance?: number;
  accountBalance?: number;
  serviceCurrency?: string;
  walletCurrency?: string;
  fx?: { quoteCurrency: string; usdQuote: number; eurQuote: number };
  admin?: { pendingAll: number; loanQueue: number };
};

type LivePulseContextValue = {
  pulse: LivePulse | null;
  lastFetchAt: number | null;
  fetching: boolean;
  tick: () => Promise<void>;
};

const LivePulseContext = createContext<LivePulseContextValue | null>(null);

export function LivePulseProvider({
  children,
  intervalMs = 8_000,
}: {
  children: ReactNode;
  intervalMs?: number;
}) {
  const [pulse, setPulse] = useState<LivePulse | null>(null);
  const [lastFetchAt, setLastFetchAt] = useState<number | null>(null);
  const [fetching, setFetching] = useState(false);

  const tick = useCallback(async () => {
    setFetching(true);
    try {
      const { firebaseBearer } = await import("@/lib/vault-client");
      const token = await firebaseBearer().catch(() => null);
      const headers: HeadersInit = token ? { Authorization: `Bearer ${token}` } : {};
      const res = await fetch("/api/live/pulse", { cache: "no-store", headers });
      if (!res.ok) return;
      const data = (await res.json()) as LivePulse;
      setPulse(data);
      setLastFetchAt(Date.now());
    } catch {
      /* network blip */
    } finally {
      setFetching(false);
    }
  }, []);

  useLivePoll(() => {
    void tick();
  }, intervalMs);

  const value = useMemo(
    () => ({ pulse, lastFetchAt, fetching, tick }),
    [pulse, lastFetchAt, fetching, tick],
  );

  return <LivePulseContext.Provider value={value}>{children}</LivePulseContext.Provider>;
}

export function useLivePulse() {
  const ctx = useContext(LivePulseContext);
  return (
    ctx ?? {
      pulse: null,
      lastFetchAt: null,
      fetching: false,
      tick: async () => {},
    }
  );
}

export function useFxRates() {
  const { pulse } = useLivePulse();
  return pulse?.fx ?? null;
}