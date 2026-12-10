"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useAuthUser } from "@/components/auth/auth-user-provider";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { fetchCredits, type CreditSnapshot } from "@/lib/credits/client";

type CreditContextValue = {
  credits: CreditSnapshot | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  setBalance: (balance: number) => void;
};

const CreditContext = createContext<CreditContextValue>({
  credits: null,
  loading: true,
  error: null,
  refresh: async () => {},
  setBalance: () => {},
});

export function CreditProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuthUser();
  const [credits, setCredits] = useState<CreditSnapshot | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadedFor, setLoadedFor] = useState<string | null>(null);
  const loading = user.authenticated ? loadedFor !== user.id : false;

  const refresh = useCallback(async () => {
    if (!user.authenticated) {
      setCredits(null);
      setLoadedFor(null);
      return;
    }

    try {
      setError(null);
      const next = await fetchCredits();
      setCredits(next);
      setLoadedFor(user.id);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Gagal memuat kredit.");
      setLoadedFor(user.id);
    }
  }, [user.authenticated, user.id]);

  useEffect(() => {
    if (!user.authenticated) return;
    let active = true;
    void (async () => {
      try {
        const next = await fetchCredits();
        if (!active) return;
        setError(null);
        setCredits(next);
        setLoadedFor(user.id);
      } catch (caught) {
        if (!active) return;
        setError(caught instanceof Error ? caught.message : "Gagal memuat kredit.");
        setLoadedFor(user.id);
      }
    })();
    return () => {
      active = false;
    };
  }, [user.authenticated, user.id]);

  useEffect(() => {
    if (!user.authenticated) return;
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    const channel = supabase
      .channel(`credits:${user.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "user_credits",
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          const next = payload.new as Record<string, unknown> | null;
          if (!next) return;
          setCredits((current) => {
            const base: CreditSnapshot = current ?? {
              plan: "free",
              planLabel: "Paket Gratis",
              balance: 2000,
              monthlyAllowance: 2000,
              periodStart: "",
              periodEnd: "",
            };
            return {
              ...base,
              plan: String(next.plan ?? base.plan),
              planLabel: String(next.plan ?? base.plan) === "free" ? "Paket Gratis" : String(next.plan ?? base.plan),
              balance: Number(next.balance ?? base.balance),
              monthlyAllowance: Number(next.monthly_allowance ?? base.monthlyAllowance),
              periodStart: String(next.period_start ?? base.periodStart),
              periodEnd: String(next.period_end ?? base.periodEnd),
            };
          });
        },
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [user.authenticated, user.id]);

  const setBalance = useCallback((balance: number) => {
    setCredits((current) => (current ? { ...current, balance } : current));
  }, []);

  const value = useMemo(
    () => ({
      credits: user.authenticated ? credits : null,
      loading,
      error,
      refresh,
      setBalance,
    }),
    [user.authenticated, credits, loading, error, refresh, setBalance],
  );

  return <CreditContext.Provider value={value}>{children}</CreditContext.Provider>;
}

export function useCredits() {
  return useContext(CreditContext);
}
