import { useQuery, queryOptions } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { fetchQuotes, fetchSeries, fetchNews, type Quote } from "./yahoo.functions";
import { ALL_STOCK_SYMBOLS, INDEX_SYMBOLS, type TimeRange } from "./market-data";

// Universe quotes (all stocks) — single shared cache feeds watchlist, movers, dialog
export function useUniverseQuotes() {
  const fn = useServerFn(fetchQuotes);
  return useQuery(
    queryOptions({
      queryKey: ["quotes", "universe"],
      queryFn: () => fn({ data: { symbols: ALL_STOCK_SYMBOLS } }),
      refetchInterval: 60_000,
      staleTime: 30_000,
    }),
  );
}

export function useIndexQuotes() {
  const fn = useServerFn(fetchQuotes);
  return useQuery(
    queryOptions({
      queryKey: ["quotes", "indices"],
      queryFn: () => fn({ data: { symbols: INDEX_SYMBOLS } }),
      refetchInterval: 60_000,
      staleTime: 30_000,
    }),
  );
}

export function useQuotesFor(symbols: string[]) {
  const fn = useServerFn(fetchQuotes);
  const key = [...symbols].sort().join(",");
  return useQuery(
    queryOptions({
      queryKey: ["quotes", "custom", key],
      queryFn: () => fn({ data: { symbols } }),
      refetchInterval: 60_000,
      staleTime: 30_000,
      enabled: symbols.length > 0,
    }),
  );
}

export function useSeries(symbol: string, range: TimeRange) {
  const fn = useServerFn(fetchSeries);
  return useQuery(
    queryOptions({
      queryKey: ["series", symbol, range],
      queryFn: () => fn({ data: { symbol, range } }),
      refetchInterval: range === "1D" ? 60_000 : 5 * 60_000,
      staleTime: 30_000,
      enabled: !!symbol,
    }),
  );
}

export function useNewsFor(symbol: string) {
  const fn = useServerFn(fetchNews);
  return useQuery(
    queryOptions({
      queryKey: ["news", symbol],
      queryFn: () => fn({ data: { symbol } }),
      refetchInterval: 5 * 60_000,
      staleTime: 2 * 60_000,
      enabled: !!symbol,
    }),
  );
}

export function quotesToMap(quotes: Quote[] | undefined): Record<string, Quote> {
  const m: Record<string, Quote> = {};
  if (!quotes) return m;
  for (const q of quotes) m[q.symbol] = q;
  return m;
}