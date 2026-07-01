import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./use-auth";

const DEFAULTS = ["AAPL", "NVDA", "MSFT", "TSLA", "AMZN", "META", "GOOGL"];
const LS_KEY = "tickr.watchlist";

function readLocal(): string[] {
  if (typeof window === "undefined") return DEFAULTS;
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return DEFAULTS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length ? parsed : DEFAULTS;
  } catch {
    return DEFAULTS;
  }
}

export function useWatchlist() {
  const { user, loading: authLoading } = useAuth();
  const [watchlist, setWatchlistState] = useState<string[]>(DEFAULTS);
  const [ready, setReady] = useState(false);

  // Load
  useEffect(() => {
    if (authLoading) return;
    let cancelled = false;
    (async () => {
      if (!user) {
        setWatchlistState(readLocal());
        setReady(true);
        return;
      }
      const { data, error } = await supabase
        .from("watchlist_items")
        .select("symbol, position")
        .eq("user_id", user.id)
        .order("position", { ascending: true });
      if (cancelled) return;
      if (error || !data || data.length === 0) {
        // Seed from local on first login
        const seed = readLocal();
        if (user && seed.length) {
          await supabase.from("watchlist_items").upsert(
            seed.map((symbol, i) => ({ user_id: user.id, symbol, position: i })),
            { onConflict: "user_id,symbol" },
          );
        }
        setWatchlistState(seed);
      } else {
        setWatchlistState(data.map((r) => r.symbol));
      }
      setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [user, authLoading]);

  const setWatchlist = useCallback(
    (next: string[]) => {
      setWatchlistState(next);
      if (!user) {
        try {
          localStorage.setItem(LS_KEY, JSON.stringify(next));
        } catch {}
        return;
      }
      // Sync to DB: replace all rows for this user
      (async () => {
        await supabase.from("watchlist_items").delete().eq("user_id", user.id);
        if (next.length) {
          await supabase.from("watchlist_items").insert(
            next.map((symbol, i) => ({ user_id: user.id, symbol, position: i })),
          );
        }
      })();
    },
    [user],
  );

  return { watchlist, setWatchlist, ready };
}