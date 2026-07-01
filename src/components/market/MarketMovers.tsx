import { formatPrice, formatPct } from "@/lib/market-data";
import { useUniverseQuotes } from "@/lib/use-market";
import type { Quote } from "@/lib/yahoo.functions";
import { ArrowUpRight, ArrowDownRight, Flame, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function MarketMovers({ onSelect }: { onSelect: (sym: string) => void }) {
  const { data, isLoading } = useUniverseQuotes();
  const sorted = [...(data ?? [])].sort((a, b) => b.changePct - a.changePct);
  const gainers = sorted.slice(0, 6);
  const losers = sorted.slice(-6).reverse();
  return (
    <aside className="flex flex-col h-full bg-card border-l border-border">
      <div className="px-4 py-3 border-b border-border flex items-center gap-2">
        <Flame className="h-4 w-4 text-warning" />
        <h2 className="text-sm font-bold uppercase tracking-wider">Market Movers</h2>
        {isLoading && <Loader2 className="h-3 w-3 animate-spin text-muted-foreground ml-auto" />}
      </div>
      <div className="flex-1 overflow-y-auto">
        {isLoading && !data ? (
          <div className="p-6 text-center text-xs text-muted-foreground">Loading live quotes…</div>
        ) : (
          <>
            <MoverSection title="Top Gainers" stocks={gainers} positive onSelect={onSelect} />
            <MoverSection title="Top Losers" stocks={losers} positive={false} onSelect={onSelect} />
          </>
        )}
      </div>
    </aside>
  );
}

function MoverSection({
  title,
  stocks,
  positive,
  onSelect,
}: {
  title: string;
  stocks: Quote[];
  positive: boolean;
  onSelect: (sym: string) => void;
}) {
  return (
    <div>
      <div className="px-4 pt-4 pb-2 flex items-center gap-2">
        {positive ? (
          <ArrowUpRight className="h-3.5 w-3.5 text-bull" />
        ) : (
          <ArrowDownRight className="h-3.5 w-3.5 text-bear" />
        )}
        <h3 className={cn("text-[11px] font-bold uppercase tracking-wider", positive ? "text-bull" : "text-bear")}>
          {title}
        </h3>
      </div>
      <ul>
        {stocks.map((s) => (
          <li key={s.symbol}>
            <button
              onClick={() => onSelect(s.symbol)}
              className="w-full flex items-center justify-between px-4 py-2 hover:bg-accent/50 transition-colors text-left"
            >
              <div className="min-w-0 pr-2">
                <div className="text-sm font-bold">{s.symbol}</div>
                <div className="text-[11px] text-muted-foreground truncate">{s.name}</div>
              </div>
              <div className="text-right tabular shrink-0">
                <div className="text-sm font-semibold">{formatPrice(s.price)}</div>
                <div className={cn("text-[11px] font-bold", positive ? "text-bull" : "text-bear")}>
                  {formatPct(s.changePct)}
                </div>
              </div>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}