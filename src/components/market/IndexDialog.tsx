import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { STOCK_META, formatPrice, formatPct, type IndexMeta } from "@/lib/market-data";
import { useUniverseQuotes, useIndexQuotes, quotesToMap } from "@/lib/use-market";
import { Plus, Check } from "lucide-react";
import { cn } from "@/lib/utils";

export function IndexDialog({
  index,
  open,
  onOpenChange,
  watchlist,
  onAdd,
  onSelect,
}: {
  index: IndexMeta | null;
  open: boolean;
  onOpenChange: (v: boolean) => void;
  watchlist: string[];
  onAdd: (sym: string) => void;
  onSelect: (sym: string) => void;
}) {
  const { data: universe } = useUniverseQuotes();
  const { data: indexQuotes } = useIndexQuotes();
  const quotes = quotesToMap(universe);
  const idxMap = quotesToMap(indexQuotes);
  if (!index) return null;
  const idxQ = idxMap[index.symbol];
  const up = (idxQ?.change ?? 0) >= 0;
  const stocks = (index.constituents || []).map((s) => STOCK_META[s]).filter(Boolean);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl p-0 gap-0 max-h-[80vh] flex flex-col">
        <DialogHeader className="px-5 py-4 border-b border-border">
          <DialogTitle className="flex items-center gap-3 text-base">
            <span className="font-black">{index.name}</span>
            <span className="text-xs text-muted-foreground font-mono">{index.displaySymbol}</span>
            <span className="tabular text-sm font-semibold ml-auto">
              {idxQ ? formatPrice(idxQ.price) : "—"}
            </span>
            {idxQ && (
              <span className={cn("text-xs font-bold tabular", up ? "text-bull" : "text-bear")}>
                {formatPct(idxQ.changePct)}
              </span>
            )}
          </DialogTitle>
        </DialogHeader>
        <div className="overflow-y-auto flex-1">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-card border-b border-border">
              <tr className="text-[10px] uppercase tracking-wider text-muted-foreground">
                <th className="text-left px-4 py-2 font-semibold">Symbol</th>
                <th className="text-left px-4 py-2 font-semibold">Name</th>
                <th className="text-right px-4 py-2 font-semibold">Price</th>
                <th className="text-right px-4 py-2 font-semibold">Change</th>
                <th className="text-right px-4 py-2 font-semibold w-20">Action</th>
              </tr>
            </thead>
            <tbody>
              {stocks.map((s) => {
                const inList = watchlist.includes(s.symbol);
                const q = quotes[s.symbol];
                const u = (q?.change ?? 0) >= 0;
                return (
                  <tr key={s.symbol} className="border-b border-border hover:bg-accent/30">
                    <td className="px-4 py-2.5">
                      <button
                        onClick={() => {
                          onSelect(s.symbol);
                          onOpenChange(false);
                        }}
                        className="font-bold hover:text-primary"
                      >
                        {s.symbol}
                      </button>
                    </td>
                    <td className="px-4 py-2.5 text-muted-foreground truncate max-w-[200px]">{s.name}</td>
                    <td className="px-4 py-2.5 text-right tabular font-semibold">
                      {q ? formatPrice(q.price) : "—"}
                    </td>
                    <td className={cn("px-4 py-2.5 text-right tabular font-semibold", u ? "text-bull" : "text-bear")}>
                      {q ? formatPct(q.changePct) : "—"}
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <Button
                        size="sm"
                        variant={inList ? "secondary" : "default"}
                        className="h-7 px-2 text-xs"
                        onClick={() => !inList && onAdd(s.symbol)}
                        disabled={inList}
                      >
                        {inList ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </DialogContent>
    </Dialog>
  );
}