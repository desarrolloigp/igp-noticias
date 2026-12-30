export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export interface MarketQuoteItem {
  symbol: string;
  price: number;
  changePercent: number;
}

const SYMBOLS = ["SPY", "QQQ", "GLD", "NVDA"] as const;

const FALLBACK_QUOTES: readonly MarketQuoteItem[] = [
  { symbol: "SPY", price: 738.58, changePercent: -0.22 },
  { symbol: "QQQ", price: 678.67, changePercent: -0.32 },
  { symbol: "GLD", price: 329.02, changePercent: -1.03 },
  { symbol: "NVDA", price: 141.85, changePercent: 0.01 },
];

const CACHE_TTL_MS = 60_000;

let cachedPayload: {
  expiresAt: number;
  live: boolean;
  provider: "finnhub" | "yahoo" | "fallback";
  updatedAt: string;
  quotes: MarketQuoteItem[];
} | null = null;

async function fetchFinnhubQuote(
  symbol: string,
  apiKey: string,
): Promise<MarketQuoteItem | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch(
      `https://finnhub.io/api/v1/quote?symbol=${encodeURIComponent(symbol)}&token=${encodeURIComponent(apiKey)}`,
      { cache: "no-store", signal: controller.signal },
    );
    if (!response.ok) return null;
    const data = (await response.json()) as { c?: unknown; dp?: unknown };
    const price =
      typeof data.c === "number" && Number.isFinite(data.c) && data.c > 0
        ? data.c
        : null;
    const changePercent =
      typeof data.dp === "number" && Number.isFinite(data.dp) ? data.dp : 0;
    if (price === null) return null;
    return { symbol, price, changePercent };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchYahooQuote(symbol: string): Promise<MarketQuoteItem | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch(
      `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=1d&range=1d`,
      {
        cache: "no-store",
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; IGP-Soluciones/1.0)",
          Accept: "application/json",
        },
        signal: controller.signal,
      },
    );
    if (!response.ok) return null;
    const data = (await response.json()) as {
      chart?: {
        result?: Array<{
          meta?: {
            regularMarketPrice?: unknown;
            chartPreviousClose?: unknown;
            previousClose?: unknown;
          };
        }>;
      };
    };
    const meta = data.chart?.result?.[0]?.meta;
    const price =
      typeof meta?.regularMarketPrice === "number" &&
      Number.isFinite(meta.regularMarketPrice) &&
      meta.regularMarketPrice > 0
        ? meta.regularMarketPrice
        : null;
    if (price === null) return null;
    const prevRaw = meta?.chartPreviousClose ?? meta?.previousClose;
    const prevClose =
      typeof prevRaw === "number" && Number.isFinite(prevRaw) && prevRaw > 0
        ? prevRaw
        : null;
    const changePercent = prevClose
      ? Number((((price - prevClose) / prevClose) * 100).toFixed(2))
      : 0;
    return { symbol, price, changePercent };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function GET(): Promise<Response> {
  const now = Date.now();
  if (cachedPayload && cachedPayload.expiresAt > now) {
    return Response.json(
      {
        live: cachedPayload.live,
        provider: cachedPayload.provider,
        updatedAt: cachedPayload.updatedAt,
        quotes: cachedPayload.quotes,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  }

  const apiKey = process.env.FINNHUB_API_KEY?.trim();
  let provider: "finnhub" | "yahoo" | "fallback" = "fallback";
  let results: Array<MarketQuoteItem | null> = SYMBOLS.map(() => null);

  if (apiKey) {
    results = await Promise.all(
      SYMBOLS.map((symbol) => fetchFinnhubQuote(symbol, apiKey)),
    );
    if (results.some((item) => item !== null)) {
      provider = "finnhub";
    }
  }

  if (provider === "fallback") {
    results = await Promise.all(
      SYMBOLS.map((symbol) => fetchYahooQuote(symbol)),
    );
    if (results.some((item) => item !== null)) {
      provider = "yahoo";
    }
  }

  const quotes = SYMBOLS.map((symbol, idx) => {
    const liveItem = results[idx];
    if (liveItem) return liveItem;
    return FALLBACK_QUOTES[idx];
  });
  const live = provider !== "fallback";
  const updatedAt = new Date(now).toISOString();

  cachedPayload = {
    expiresAt: now + CACHE_TTL_MS,
    live,
    provider,
    updatedAt,
    quotes,
  };

  return Response.json(
    { live, provider, updatedAt, quotes },
    { headers: { "Cache-Control": "no-store" } },
  );
}
