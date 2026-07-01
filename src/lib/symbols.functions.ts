import { createServerFn } from "@tanstack/react-start";

export type SymbolMatch = {
  symbol: string;
  name: string;
  exchange: string;
  etf: boolean;
};

const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";

const EXCHANGE_MAP: Record<string, string> = {
  NMS: "NASDAQ",
  NGM: "NASDAQ",
  NCM: "NASDAQ",
  NYQ: "NYSE",
  ASE: "NYSE American",
  PCX: "NYSE Arca",
  BTS: "BATS",
  PNK: "OTC",
  OBB: "OTC",
  CCY: "Currency",
  CCC: "Crypto",
  SNP: "Index",
  DJI: "Index",
};

type YahooQuote = {
  symbol?: string;
  shortname?: string;
  longname?: string;
  quoteType?: string;
  exchange?: string;
  exchDisp?: string;
  isYahooFinance?: boolean;
};

export const searchSymbols = createServerFn({ method: "GET" })
  .inputValidator((data: { query: string; limit?: number }) => ({
    query: String(data?.query ?? "").trim(),
    limit: Math.min(Math.max(data?.limit ?? 12, 1), 50),
  }))
  .handler(async ({ data }): Promise<SymbolMatch[]> => {
    if (!data.query) return [];
    try {
      const url = `https://query2.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(
        data.query,
      )}&quotesCount=${data.limit}&newsCount=0&enableFuzzyQuery=false&quotesQueryId=tss_match_phrase_query`;
      const res = await fetch(url, { headers: { "User-Agent": UA, Accept: "application/json" } });
      if (!res.ok) return [];
      const json = (await res.json()) as { quotes?: YahooQuote[] };
      const quotes = json.quotes ?? [];
      const out: SymbolMatch[] = [];
      for (const q of quotes) {
        if (!q.symbol || !q.isYahooFinance) continue;
        const type = (q.quoteType ?? "").toUpperCase();
        // Skip option/future contracts and other non-tradable noise
        if (type === "OPTION" || type === "FUTURE") continue;
        out.push({
          symbol: q.symbol,
          name: q.longname || q.shortname || q.symbol,
          exchange: q.exchDisp || EXCHANGE_MAP[q.exchange ?? ""] || q.exchange || "",
          etf: type === "ETF",
        });
        if (out.length >= data.limit) break;
      }
      return out;
    } catch (e) {
      console.warn("symbol search failed", e);
      return [];
    }
  });