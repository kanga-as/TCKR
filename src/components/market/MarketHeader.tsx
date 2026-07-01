import { INDICES, formatPrice, formatPct, type IndexMeta } from "@/lib/market-data";
import { useIndexQuotes, quotesToMap } from "@/lib/use-market";
import { TrendingUp, TrendingDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Link } from "@tanstack/react-router";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LogOut, User as UserIcon } from "lucide-react";
import { toast } from "sonner";

export function MarketHeader({
  onIndexClick,
}: {
  onIndexClick: (idx: IndexMeta) => void;
}) {
  const { data, isLoading } = useIndexQuotes();
  const quotes = quotesToMap(data);
  const { user } = useAuth();
  const signOut = async () => {
    await supabase.auth.signOut();
    toast.success("Signed out");
  };
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur">
      <div className="flex items-center gap-4 px-4 py-2.5">
        <div className="flex items-center gap-2 pr-4 border-r border-border">
          <div className="h-7 w-7 rounded-md bg-primary/20 grid place-items-center">
            <span className="text-primary text-xs font-black">◆</span>
          </div>
          <span className="font-black tracking-tight text-sm hidden sm:block">TICKR</span>
        </div>
        <div className="flex-1 overflow-x-auto">
          <div className="flex items-stretch gap-1 min-w-max">
            {INDICES.map((idx) => {
              const q = quotes[idx.symbol];
              const up = (q?.change ?? 0) >= 0;
              return (
                <button
                  key={idx.symbol}
                  onClick={() => onIndexClick(idx)}
                  className={cn(
                    "group flex items-center gap-2.5 px-3 py-1.5 rounded-md transition-colors hover:bg-accent cursor-pointer",
                  )}
                  type="button"
                >
                  <div className="text-left">
                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
                      {idx.name}
                    </div>
                    <div className="flex items-center gap-2 tabular">
                      <span className="text-sm font-semibold">
                        {q ? formatPrice(q.price) : isLoading ? "…" : "—"}
                      </span>
                      {q && (
                        <span
                          className={cn(
                            "text-xs font-medium flex items-center gap-0.5",
                            up ? "text-bull" : "text-bear",
                          )}
                        >
                          {up ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                          {formatPct(q.changePct)}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden md:flex items-center gap-2 text-[10px] text-muted-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-bull animate-pulse" />
            <span className="uppercase tracking-wider font-semibold">Live</span>
          </div>
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="h-8 gap-1.5 px-2">
                  <div className="h-6 w-6 rounded-full bg-primary/20 grid place-items-center text-[10px] font-bold text-primary">
                    {(user.email ?? "?").slice(0, 1).toUpperCase()}
                  </div>
                  <span className="hidden sm:inline text-xs max-w-[140px] truncate">{user.email}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="font-normal">
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Signed in as</div>
                  <div className="text-sm font-medium truncate">{user.email}</div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={signOut} className="cursor-pointer">
                  <LogOut className="h-4 w-4" /> Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button asChild size="sm" variant="outline" className="h-8 gap-1.5">
              <Link to="/auth">
                <UserIcon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Sign in</span>
              </Link>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}