// Static universe metadata only. All numeric market data is fetched live
// from Yahoo Finance through `src/lib/yahoo.functions.ts`.

export type StockMeta = {
  symbol: string; // display symbol (e.g. BRK.B)
  name: string;
  sector: string;
};

export type IndexMeta = {
  symbol: string; // Yahoo symbol (e.g. ^GSPC)
  displaySymbol: string; // shown to user
  name: string;
  constituents?: string[]; // stock display symbols
};

export const STOCKS: StockMeta[] = [
  ["AAPL", "Apple Inc.", "Technology", 232.14, 1.87, 0.81, 3520, 6.43, 8.2, 225.3, 198.4, "Buy", 260.1, 164.08],
  ["MSFT", "Microsoft Corp.", "Technology", 432.5, -2.31, -0.53, 3210, 11.8, 16.4, 428.1, 401.2, "Strong Buy", 468.35, 309.45],
  ["NVDA", "NVIDIA Corp.", "Semiconductors", 138.62, 4.05, 3.01, 3410, 2.54, 122.4, 130.5, 102.1, "Strong Buy", 152.89, 75.61],
  ["GOOGL", "Alphabet Inc.", "Communication", 175.8, 0.42, 0.24, 2150, 7.55, 13.6, 172.3, 163.8, "Buy", 191.75, 127.9],
  ["AMZN", "Amazon.com Inc.", "Consumer Discretionary", 207.45, 3.12, 1.53, 2180, 4.18, 11.0, 200.8, 184.6, "Strong Buy", 215.9, 144.05],
  ["META", "Meta Platforms", "Communication", 580.2, -5.4, -0.92, 1470, 21.4, 19.0, 565.4, 488.7, "Buy", 602.95, 414.5],
  ["TSLA", "Tesla Inc.", "Auto", 248.5, 6.81, 2.82, 791, 3.71, -8.7, 235.6, 220.3, "Hold", 299.29, 138.8],
  ["BRK.B", "Berkshire Hathaway", "Financials", 462.15, 0.95, 0.21, 994, 22.6, 5.2, 458.7, 410.9, "Hold", 484.1, 351.5],
  ["JPM", "JPMorgan Chase", "Financials", 226.4, -1.12, -0.49, 633, 17.2, 6.4, 220.8, 196.5, "Buy", 232.85, 168.41],
  ["V", "Visa Inc.", "Financials", 308.2, 0.64, 0.21, 597, 9.45, 10.1, 295.4, 278.6, "Buy", 312.6, 252.7],
  ["JNJ", "Johnson & Johnson", "Healthcare", 161.5, -0.42, -0.26, 388, 9.92, 4.3, 158.6, 152.8, "Hold", 175.97, 143.13],
  ["WMT", "Walmart Inc.", "Consumer Staples", 84.6, 0.78, 0.93, 681, 2.41, 5.0, 80.1, 71.4, "Buy", 87.4, 56.4],
  ["XOM", "Exxon Mobil", "Energy", 117.4, 1.65, 1.43, 514, 8.32, -7.1, 115.3, 113.6, "Hold", 126.34, 95.77],
  ["UNH", "UnitedHealth", "Healthcare", 568.9, -3.4, -0.59, 524, 27.85, 8.0, 575.2, 530.4, "Buy", 630.73, 436.39],
  ["PG", "Procter & Gamble", "Consumer Staples", 174.2, 0.31, 0.18, 410, 6.18, 2.4, 172.4, 165.3, "Hold", 180.43, 144.0],
  ["HD", "Home Depot", "Consumer Discretionary", 412.6, -1.85, -0.45, 410, 15.1, -3.2, 405.7, 372.4, "Buy", 426.43, 323.77],
  ["BAC", "Bank of America", "Financials", 46.8, 0.42, 0.91, 360, 3.21, 2.8, 44.2, 38.9, "Buy", 48.08, 32.31],
  ["AVGO", "Broadcom Inc.", "Semiconductors", 178.5, 5.62, 3.25, 832, 4.85, 47.2, 168.4, 145.2, "Strong Buy", 186.42, 99.5],
  ["KO", "Coca-Cola", "Consumer Staples", 70.4, 0.18, 0.26, 304, 2.51, 3.8, 69.8, 64.2, "Hold", 73.53, 58.95],
  ["PEP", "PepsiCo", "Consumer Staples", 158.3, -0.62, -0.39, 217, 7.16, 0.6, 161.5, 165.4, "Hold", 183.41, 152.36],
  ["CSCO", "Cisco Systems", "Technology", 58.4, 0.34, 0.59, 235, 3.24, 1.2, 56.8, 51.4, "Hold", 60.18, 44.5],
  ["INTC", "Intel Corp.", "Semiconductors", 22.45, -0.61, -2.64, 96, -1.42, -6.2, 24.1, 28.3, "Sell", 51.28, 18.51],
  ["AMD", "Advanced Micro Devices", "Semiconductors", 138.4, 4.21, 3.14, 224, 2.85, 17.6, 135.6, 152.3, "Buy", 227.3, 121.8],
  ["NFLX", "Netflix Inc.", "Communication", 762.3, 8.94, 1.19, 326, 17.8, 14.8, 745.2, 658.3, "Buy", 798.5, 472.99],
  ["DIS", "Walt Disney", "Communication", 96.4, -1.21, -1.24, 175, 4.18, 2.1, 99.5, 102.6, "Hold", 123.74, 78.73],
  ["CRM", "Salesforce", "Technology", 328.5, 2.41, 0.74, 314, 6.05, 11.0, 320.4, 285.6, "Buy", 369.0, 212.0],
  ["ORCL", "Oracle Corp.", "Technology", 168.4, 1.85, 1.11, 462, 5.62, 8.4, 162.3, 137.5, "Buy", 196.04, 99.26],
  ["MA", "Mastercard", "Financials", 502.8, -2.4, -0.47, 466, 13.4, 11.0, 495.7, 462.3, "Buy", 528.79, 412.38],
  ["ADBE", "Adobe Inc.", "Technology", 484.2, -4.65, -0.95, 215, 11.85, 10.6, 498.3, 519.4, "Hold", 638.25, 433.97],
  ["PFE", "Pfizer Inc.", "Healthcare", 28.4, -0.32, -1.11, 161, 1.45, -42.0, 28.9, 28.5, "Hold", 35.46, 25.2],
  ["COIN", "Coinbase Global", "Financials", 268.5, 12.45, 4.85, 67, 4.21, 105.2, 245.6, 218.4, "Buy", 298.78, 142.58],
  ["PLTR", "Palantir Technologies", "Technology", 72.6, 3.21, 4.63, 165, 0.18, 27.0, 68.4, 38.5, "Hold", 84.8, 17.41],
  ["UBER", "Uber Technologies", "Industrials", 76.4, 1.45, 1.93, 159, 1.89, 16.0, 74.2, 68.4, "Buy", 87.0, 54.84],
  ["BA", "Boeing Company", "Industrials", 162.4, -3.84, -2.31, 122, -7.42, -14.6, 168.5, 184.3, "Hold", 267.54, 137.03],
].map(([symbol, name, sector]) => ({
  symbol: symbol as string,
  name: name as string,
  sector: sector as string,
}));

export const STOCK_META: Record<string, StockMeta> = Object.fromEntries(
  STOCKS.map((s) => [s.symbol, s]),
);

export const ALL_STOCK_SYMBOLS = STOCKS.map((s) => s.symbol);

export const INDICES: IndexMeta[] = [
  {
    symbol: "^GSPC",
    displaySymbol: "SPX",
    name: "S&P 500",
    constituents: ["AAPL","MSFT","NVDA","GOOGL","AMZN","META","TSLA","BRK.B","JPM","V","JNJ","WMT","XOM","UNH","PG","HD","BAC","AVGO","KO","PEP","CSCO","INTC","AMD","NFLX","DIS","CRM","ORCL","ADBE","PFE","MA","BA"],
  },
  {
    symbol: "^IXIC",
    displaySymbol: "IXIC",
    name: "NASDAQ",
    constituents: ["AAPL","MSFT","NVDA","GOOGL","AMZN","META","TSLA","AVGO","CSCO","INTC","AMD","NFLX","ADBE","ORCL","CRM","PLTR","COIN"],
  },
  {
    symbol: "^DJI",
    displaySymbol: "DJI",
    name: "Dow Jones",
    constituents: ["AAPL","MSFT","JPM","V","JNJ","WMT","UNH","PG","HD","KO","CSCO","INTC","DIS","CRM","BA","AMZN"],
  },
  { symbol: "GC=F", displaySymbol: "GOLD", name: "Gold" },
  { symbol: "SI=F", displaySymbol: "SILVER", name: "Silver" },
  { symbol: "CL=F", displaySymbol: "OIL", name: "Crude Oil" },
  { symbol: "BTC-USD", displaySymbol: "BTC", name: "Bitcoin" },
];

export const INDEX_SYMBOLS = INDICES.map((i) => i.symbol);

export type TimeRange =
  | "1D"
  | "1W"
  | "1M"
  | "3M"
  | "6M"
  | "YTD"
  | "1Y"
  | "3Y"
  | "5Y"
  | "10Y"
  | "MAX";
export const RANGES: TimeRange[] = ["1D", "1W", "1M", "3M", "6M", "YTD", "1Y", "3Y", "5Y", "10Y", "MAX"];

// Lightweight metadata for non-stock assets (commodities, crypto, indices)
// so StockDetail can render a price chart for header items like Gold, Silver,
// Crude Oil, and Bitcoin without requiring them in STOCK_META.
export const ASSET_META: Record<string, StockMeta> = {
  "GC=F": { symbol: "GC=F", name: "Gold Futures", sector: "Commodity" },
  "SI=F": { symbol: "SI=F", name: "Silver Futures", sector: "Commodity" },
  "CL=F": { symbol: "CL=F", name: "Crude Oil Futures", sector: "Commodity" },
  "BTC-USD": { symbol: "BTC-USD", name: "Bitcoin USD", sector: "Crypto" },
  "^GSPC": { symbol: "^GSPC", name: "S&P 500", sector: "Index" },
  "^IXIC": { symbol: "^IXIC", name: "NASDAQ Composite", sector: "Index" },
  "^DJI": { symbol: "^DJI", name: "Dow Jones Industrial Average", sector: "Index" },
};

export function getAssetMeta(symbol: string): StockMeta | undefined {
  return STOCK_META[symbol] ?? ASSET_META[symbol];
}

export const formatPrice = (n: number) =>
  n >= 1000
    ? n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : n.toFixed(2);

export const formatPct = (n: number) => `${n >= 0 ? "+" : ""}${n.toFixed(2)}%`;
export const formatChange = (n: number) => `${n >= 0 ? "+" : ""}${n.toFixed(2)}`;

const RTF = typeof Intl !== "undefined" ? new Intl.RelativeTimeFormat(undefined, { numeric: "auto" }) : null;
export function formatRelativeTime(unixSeconds: number): string {
  const diff = unixSeconds * 1000 - Date.now();
  const abs = Math.abs(diff);
  if (!RTF) return new Date(unixSeconds * 1000).toLocaleString();
  if (abs < 60_000) return RTF.format(Math.round(diff / 1000), "second");
  if (abs < 3_600_000) return RTF.format(Math.round(diff / 60_000), "minute");
  if (abs < 86_400_000) return RTF.format(Math.round(diff / 3_600_000), "hour");
  if (abs < 7 * 86_400_000) return RTF.format(Math.round(diff / 86_400_000), "day");
  return new Date(unixSeconds * 1000).toLocaleDateString();
}

export function formatMarketTime(unixSeconds: number, tz = "America/New_York"): string {
  try {
    return new Date(unixSeconds * 1000).toLocaleString(undefined, {
      timeZone: tz,
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZoneName: "short",
    });
  } catch {
    return new Date(unixSeconds * 1000).toLocaleString();
  }
}