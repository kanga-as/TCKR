import { createServerFn } from "@tanstack/react-start";

const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";

// Tiny in-memory cache keyed by URL. Survives within a single Worker
// instance and prevents 429 storms when React Query refetches.
type CacheEntry = { at: number; data: unknown };
const CACHE = new Map<string, CacheEntry>();
const CACHE_TTL_MS = 60_000; // 1 minute
const NEG_CACHE_TTL_MS = 30_000; // back off for 30s on rate-limit/error

async function yfFetch(url: string, ttlMs = CACHE_TTL_MS): Promise<unknown | null> {
  const cached = CACHE.get(url);
  if (cached && Date.now() - cached.at < ttlMs) return cached.data;
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": UA, Accept: "application/json" },
    });
    if (!res.ok) {
      console.warn(`Yahoo ${res.status} ${url}`);
      // Negative-cache to back off on 429/5xx
      CACHE.set(url, { at: Date.now() - (ttlMs - NEG_CACHE_TTL_MS), data: null });
      return null;
    }
    const data = await res.json();
    CACHE.set(url, { at: Date.now(), data });
    return data;
  } catch (e) {
    console.warn("Yahoo fetch failed", url, e);
    CACHE.set(url, { at: Date.now() - (ttlMs - NEG_CACHE_TTL_MS), data: null });
    return null;
  }
}

export type Quote = {
  symbol: string; // requested symbol (display)
  name: string;
  price: number;
  previousClose: number;
  open: number;
  change: number;
  changePct: number;
  high52: number;
  low52: number;
  dayHigh: number;
  dayLow: number;
  volume: number;
  currency: string;
  marketTime: number; // unix seconds
  exchangeTz: string;
};

function toYahoo(sym: string) {
  return sym.replace(".", "-");
}

type YahooQuoteResult = {
  symbol?: string;
  shortName?: string;
  longName?: string;
  regularMarketPrice?: number;
  regularMarketPreviousClose?: number;
  regularMarketOpen?: number;
  regularMarketChange?: number;
  regularMarketChangePercent?: number;
  fiftyTwoWeekHigh?: number;
  fiftyTwoWeekLow?: number;
  regularMarketDayHigh?: number;
  regularMarketDayLow?: number;
  regularMarketVolume?: number;
  currency?: string;
  regularMarketTime?: number;
  exchangeTimezoneName?: string;
};

function finiteNumber(value: unknown): number | null {
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function quoteFromYahooResult(symbol: string, q: YahooQuoteResult): Quote | null {
  const price = finiteNumber(q.regularMarketPrice);
  if (price == null) return null;

  const previousClose = finiteNumber(q.regularMarketPreviousClose);
  const open = finiteNumber(q.regularMarketOpen);
  const baseline = previousClose ?? open ?? price;
  const change = finiteNumber(q.regularMarketChange) ?? price - baseline;
  const changePct = finiteNumber(q.regularMarketChangePercent) ?? (baseline ? (change / baseline) * 100 : 0);

  return {
    symbol,
    name: q.longName ?? q.shortName ?? symbol,
    price,
    previousClose: previousClose ?? baseline,
    open: open ?? baseline,
    change,
    changePct,
    high52: Number(q.fiftyTwoWeekHigh ?? 0),
    low52: Number(q.fiftyTwoWeekLow ?? 0),
    dayHigh: Number(q.regularMarketDayHigh ?? 0),
    dayLow: Number(q.regularMarketDayLow ?? 0),
    volume: Number(q.regularMarketVolume ?? 0),
    currency: q.currency ?? "USD",
    marketTime: Number(q.regularMarketTime ?? Math.floor(Date.now() / 1000)),
    exchangeTz: q.exchangeTimezoneName ?? "America/New_York",
  };
}

async function fetchQuoteBatch(symbols: string[]): Promise<Map<string, Quote>> {
  const yahooToDisplay = new Map(symbols.map((s) => [toYahoo(s), s]));
  const url = `https://query1.finance.yahoo.com/v7/finance/quote?symbols=${encodeURIComponent(
    symbols.map(toYahoo).join(","),
  )}`;
  const j = (await yfFetch(url)) as {
    quoteResponse?: { result?: YahooQuoteResult[] };
  } | null;
  const quotes = new Map<string, Quote>();
  for (const result of j?.quoteResponse?.result ?? []) {
    const yahooSymbol = result.symbol;
    if (!yahooSymbol) continue;
    const displaySymbol = yahooToDisplay.get(yahooSymbol) ?? yahooToDisplay.get(yahooSymbol.replace("-", "."));
    if (!displaySymbol) continue;
    const quote = quoteFromYahooResult(displaySymbol, result);
    if (quote) quotes.set(displaySymbol, quote);
  }
  return quotes;
}

async function fetchQuoteOne(symbol: string): Promise<Quote | null> {
  const j = (await yfFetch(
      `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(toYahoo(symbol))}?interval=1d&range=1d`,
  )) as {
      chart: {
        result?: Array<{
          meta: Record<string, unknown>;
          indicators?: { quote?: Array<{ close?: Array<number | null> }> };
        }> | null;
        error?: unknown;
      };
  } | null;
  if (!j) return null;
  const r = j.chart?.result?.[0];
    if (!r) return null;
    const m = r.meta as {
      regularMarketPrice?: number;
      chartPreviousClose?: number;
      previousClose?: number;
      regularMarketOpen?: number;
      fiftyTwoWeekHigh?: number;
      fiftyTwoWeekLow?: number;
      regularMarketDayHigh?: number;
      regularMarketDayLow?: number;
      regularMarketVolume?: number;
      currency?: string;
      regularMarketTime?: number;
      exchangeTimezoneName?: string;
      longName?: string;
      shortName?: string;
    };
    // With a 1d chart range, `previousClose`/`chartPreviousClose` is the prior
    // regular session close, which is the correct baseline for daily % change.
    const closes = (r.indicators?.quote?.[0]?.close ?? []).filter((c): c is number => Number.isFinite(c));
    const seriesPreviousClose = closes.length >= 2 ? closes[closes.length - 2] : null;
    const price = Number(m.regularMarketPrice ?? 0);
    const prev = Number(m.previousClose ?? seriesPreviousClose ?? m.chartPreviousClose ?? price);
    const change = price - prev;
    return {
      symbol,
      name: m.longName ?? m.shortName ?? symbol,
      price,
      previousClose: prev,
      open: Number(m.regularMarketOpen ?? prev),
      change,
      changePct: prev ? (change / prev) * 100 : 0,
      high52: Number(m.fiftyTwoWeekHigh ?? 0),
      low52: Number(m.fiftyTwoWeekLow ?? 0),
      dayHigh: Number(m.regularMarketDayHigh ?? 0),
      dayLow: Number(m.regularMarketDayLow ?? 0),
      volume: Number(m.regularMarketVolume ?? 0),
      currency: m.currency ?? "USD",
      marketTime: Number(m.regularMarketTime ?? Math.floor(Date.now() / 1000)),
      exchangeTz: m.exchangeTimezoneName ?? "America/New_York",
    };
}

export const fetchQuotes = createServerFn({ method: "GET" })
  .inputValidator((data: { symbols: string[] }) => {
    if (!Array.isArray(data?.symbols)) throw new Error("symbols required");
    return { symbols: data.symbols.slice(0, 80) };
  })
  .handler(async ({ data }) => {
    const symbols = Array.from(new Set(data.symbols));
    const batchQuotes = await fetchQuoteBatch(symbols);
    const missing = symbols.filter((symbol) => !batchQuotes.has(symbol));
    const fallbackQuotes = await Promise.all(missing.map(fetchQuoteOne));
    for (const quote of fallbackQuotes) {
      if (quote) batchQuotes.set(quote.symbol, quote);
    }
    return symbols.map((symbol) => batchQuotes.get(symbol)).filter((q): q is Quote => q !== undefined);
  });

const RANGE_MAP: Record<string, { interval: string; range: string }> = {
  "1D": { interval: "5m", range: "1d" },
  "1W": { interval: "30m", range: "5d" },
  "1M": { interval: "1d", range: "1mo" },
  "3M": { interval: "1d", range: "3mo" },
  "6M": { interval: "1d", range: "6mo" },
  "YTD": { interval: "1d", range: "ytd" },
  "1Y": { interval: "1d", range: "1y" },
  "3Y": { interval: "1wk", range: "3y" },
  "5Y": { interval: "1wk", range: "5y" },
  "10Y": { interval: "1mo", range: "10y" },
  "MAX": { interval: "1mo", range: "max" },
};

export type SeriesPoint = { t: number; price: number };
export type SeriesResult = {
  symbol: string;
  currency: string;
  exchangeTz: string;
  points: SeriesPoint[];
};

export const fetchSeries = createServerFn({ method: "GET" })
  .inputValidator((data: { symbol: string; range: string }) => {
    if (!data?.symbol) throw new Error("symbol required");
    if (!RANGE_MAP[data.range]) throw new Error("invalid range");
    return data;
  })
  .handler(async ({ data }): Promise<SeriesResult> => {
    const { interval, range } = RANGE_MAP[data.range];
    const j = (await yfFetch(
      `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(toYahoo(data.symbol))}?interval=${interval}&range=${range}&includePrePost=false`,
    )) as {
      chart: {
        result?: Array<{
          meta: { currency?: string; exchangeTimezoneName?: string };
          timestamp?: number[];
          indicators: { quote: Array<{ close: Array<number | null> }> };
        }>;
      };
    } | null;
    const r = j?.chart?.result?.[0];
    if (!r || !r.timestamp) {
      return { symbol: data.symbol, currency: "USD", exchangeTz: "America/New_York", points: [] };
    }
    const closes = r.indicators.quote[0].close;
    const pts: SeriesPoint[] = [];
    for (let i = 0; i < r.timestamp.length; i++) {
      const c = closes[i];
      if (c == null) continue;
      pts.push({ t: r.timestamp[i], price: +c.toFixed(4) });
    }
    return {
      symbol: data.symbol,
      currency: r.meta.currency ?? "USD",
      exchangeTz: r.meta.exchangeTimezoneName ?? "America/New_York",
      points: pts,
    };
  });

export type NewsItem = {
  id: string;
  headline: string;
  source: string;
  publishedAt: number; // unix seconds
  url: string;
};

export const fetchNews = createServerFn({ method: "GET" })
  .inputValidator((data: { symbol: string }) => {
    if (!data?.symbol) throw new Error("symbol required");
    return data;
  })
  .handler(async ({ data }): Promise<NewsItem[]> => {
    const j = (await yfFetch(
      `https://query1.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(toYahoo(data.symbol))}&newsCount=12&quotesCount=0&enableFuzzyQuery=false`,
    )) as {
      news?: Array<{
        uuid: string;
        title: string;
        publisher: string;
        link: string;
        providerPublishTime: number;
      }>;
    } | null;
    return (j?.news ?? []).map((n) => ({
      id: n.uuid,
      headline: n.title,
      source: n.publisher,
      publishedAt: n.providerPublishTime,
      url: n.link,
    }));
  });