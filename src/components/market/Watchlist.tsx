import { useEffect, useState } from "react";
import { STOCK_META, formatPrice, formatPct } from "@/lib/market-data";
import { useUniverseQuotes, useQuotesFor, quotesToMap } from "@/lib/use-market";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Plus, X, Search, Star, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { searchSymbols, type SymbolMatch } from "@/lib/symbols.functions";

export function Watchlist({
  watchlist,
  setWatchlist,
  selected,
  onSelect,
}: {
  watchlist: string[];
  setWatchlist: (next: string[]) => void;
  selected: string;
  onSelect: (symbol: string) => void;
}) {
  const [adding, setAdding] = useState(false);
  const [query, setQuery] = useState("");
  const { data, isLoading } = useUniverseQuotes();
  const universeQuotes = quotesToMap(data);
  const extraSymbols = watchlist.filter((s) => !(s in STOCK_META));
  const { data: extraData } = useQuotesFor(extraSymbols);
  const quotes = { ...universeQuotes, ...quotesToMap(extraData) };

  // Debounce search input
  const [debounced, setDebounced] = useState("");
  useEffect(() => {
    const t = setTimeout(() => setDebounced(query.trim()), 200);
    return () => clearTimeout(t);
  }, [query]);

  const searchFn = useServerFn(searchSymbols);
  const { data: searchResults, isFetching } = useQuery({
    queryKey: ["symbol-search", debounced],
    queryFn: () => searchFn({ data: { query: debounced, limit: 12 } }),
    enabled: adding && debounced.length > 0,
    staleTime: 5 * 60_000,
    placeholderData: keepPreviousData,
  });
  const matches: SymbolMatch[] = (searchResults ?? []).filter(
    (s) => !watchlist.includes(s.symbol),
  );

  const add = (sym: string) => {
    if (!watchlist.includes(sym)) setWatchlist([...watchlist, sym]);
    setQuery("");
    setAdding(false);
  };

  const remove = (sym: string) => {
    setWatchlist(watchlist.filter((s) => s !== sym));
  };

  return (
    <aside className="flex flex-col h-full bg-card border-r border-border">
      <div className="px-4 py-3 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Star className="h-4 w-4 text-warning fill-warning" />
          <h2 className="text-sm font-bold uppercase tracking-wider">Watchlist</h2>
        </div>
        <Button
          size="icon"
          variant="ghost"
          className="h-7 w-7"
          onClick={() => setAdding((v) => !v)}
          aria-label="Add stock"
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>
      {adding && (
        <div className="p-3 border-b border-border space-y-2">
          <div className="relative">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && matches[0]) {
                  e.preventDefault();
                  add(matches[0].symbol);
                } else if (e.key === "Escape") {
                  setAdding(false);
                  setQuery("");
                }
              }}
              placeholder="Search symbol or name"
              className="h-8 pl-7 text-sm"
            />
          </div>
          <div className="space-y-0.5 max-h-56 overflow-y-auto">
            {!debounced ? (
              <div className="px-2 py-3 text-center text-xs text-muted-foreground">
                Search the NASDAQ symbol directory by ticker or company name.
              </div>
            ) : isFetching && matches.length === 0 ? (
              <div className="px-2 py-3 flex items-center justify-center gap-2 text-xs text-muted-foreground">
                <Loader2 className="h-3 w-3 animate-spin" /> Searching…
              </div>
            ) : matches.length === 0 ? (
              <div className="px-2 py-3 text-center text-xs text-muted-foreground">
                No matches for "{debounced}".
              </div>
            ) : (
              matches.map((s) => (
                <button
                  key={s.symbol}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    add(s.symbol);
                  }}
                  onClick={() => add(s.symbol)}
                  className="w-full flex items-center justify-between gap-2 text-left px-2 py-1.5 rounded hover:bg-accent text-xs"
                >
                  <span className="font-semibold shrink-0 flex items-center gap-1">
                    {s.symbol}
                    {s.etf && (
                      <span className="text-[9px] uppercase tracking-wider text-muted-foreground border border-border rounded px-1 py-0">
                        ETF
                      </span>
                    )}
                  </span>
                  <span className="text-muted-foreground truncate">{s.name}</span>
                  <span className="text-[9px] uppercase tracking-wider text-muted-foreground shrink-0">
                    {s.exchange}
                  </span>
                </button>
              ))
            )}
          </div>
        </div>
      )}
      <div className="flex-1 overflow-y-auto">
        {watchlist.length === 0 ? (
          <div className="p-6 text-center text-xs text-muted-foreground">
            Your watchlist is empty. Tap <Plus className="inline h-3 w-3" /> to add stocks.
          </div>
        ) : (
          <ul>
              {watchlist.map((sym) => {
              const q = quotes[sym];
              const meta = STOCK_META[sym] ?? { symbol: sym, name: q?.name ?? sym, sector: "" };
              const up = (q?.change ?? 0) >= 0;
              const active = sym === selected;
              return (
                <li key={sym}>
                  <div
                    className={cn(
                      "group flex items-center justify-between px-3 py-2.5 border-l-2 cursor-pointer transition-colors",
                      active
                        ? "bg-accent border-l-primary"
                        : "border-l-transparent hover:bg-accent/50",
                    )}
                    onClick={() => onSelect(sym)}
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-sm">{meta.symbol}</div>
                      <div className="text-[11px] text-muted-foreground truncate">{meta.name}</div>
                    </div>
                    <div className="text-right tabular shrink-0">
                      <div className="text-sm font-semibold">
                        {q ? formatPrice(q.price) : isLoading ? "…" : "—"}
                      </div>
                      {q && (
                        <div className={cn("text-[11px] font-medium", up ? "text-bull" : "text-bear")}>
                          {formatPct(q.changePct)}
                        </div>
                      )}
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        remove(sym);
                      }}
                      className="ml-2 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-bear"
                      aria-label={`Remove ${sym}`}
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </aside>
  );
}