import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { MarketHeader } from "@/components/market/MarketHeader";
import { Watchlist } from "@/components/market/Watchlist";
import { StockDetail } from "@/components/market/StockDetail";
import { MarketMovers } from "@/components/market/MarketMovers";
import { IndexDialog } from "@/components/market/IndexDialog";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Menu, Flame } from "lucide-react";
import type { IndexMeta } from "@/lib/market-data";
import { useWatchlist } from "@/hooks/use-watchlist";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "TICKR — Stock Market Analytics" },
      { name: "description", content: "Institutional-grade stock analytics: live prices, charts, fundamentals, and market movers." },
      { property: "og:title", content: "TICKR — Stock Market Analytics" },
      { property: "og:description", content: "Institutional-grade stock analytics dashboard." },
    ],
  }),
  component: Index,
});

function Index() {
  const { watchlist, setWatchlist } = useWatchlist();
  const [selected, setSelected] = useState<string>("AAPL");
  const [activeIndex, setActiveIndex] = useState<IndexMeta | null>(null);
  const [indexOpen, setIndexOpen] = useState(false);

  const openIndex = (idx: IndexMeta) => {
    if (idx.constituents) {
      // Show the index chart in the main content area AND open the
      // constituents dialog so users can browse the related stocks.
      setSelected(idx.symbol);
      setActiveIndex(idx);
      setIndexOpen(true);
    } else {
      // Commodities, crypto, or other single-instrument tickers — open the
      // chart for the asset directly in the main content area.
      setSelected(idx.symbol);
    }
  };
  const addToWatch = (sym: string) => {
    if (!watchlist.includes(sym)) setWatchlist([...watchlist, sym]);
  };
  const selectStock = (sym: string) => {
    addToWatch(sym);
    setSelected(sym);
  };

  return (
    <div className="h-screen flex flex-col bg-background text-foreground overflow-hidden">
      <MarketHeader onIndexClick={openIndex} />

      {/* Mobile action bar */}
      <div className="lg:hidden flex items-center justify-between gap-2 px-3 py-2 border-b border-border bg-card">
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" size="sm" className="gap-2">
              <Menu className="h-4 w-4" /> Watchlist
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-80">
            <Watchlist
              watchlist={watchlist}
              setWatchlist={setWatchlist}
              selected={selected}
              onSelect={setSelected}
            />
          </SheetContent>
        </Sheet>
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" size="sm" className="gap-2">
              <Flame className="h-4 w-4" /> Movers
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="p-0 w-80">
            <MarketMovers onSelect={selectStock} />
          </SheetContent>
        </Sheet>
      </div>

      <div className="flex-1 grid lg:grid-cols-[260px_minmax(0,1fr)_280px] min-h-0">
        <div className="hidden lg:block min-h-0">
          <Watchlist
            watchlist={watchlist}
            setWatchlist={setWatchlist}
            selected={selected}
            onSelect={setSelected}
          />
        </div>
        <main className="min-h-0 min-w-0">
          <StockDetail symbol={selected} />
        </main>
        <div className="hidden lg:block min-h-0">
          <MarketMovers onSelect={selectStock} />
        </div>
      </div>

      <IndexDialog
        index={activeIndex}
        open={indexOpen}
        onOpenChange={setIndexOpen}
        watchlist={watchlist}
        onAdd={addToWatch}
        onSelect={selectStock}
      />
    </div>
  );
}
