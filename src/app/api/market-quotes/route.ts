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
  updatedAt: string;
  quotes: MarketQuoteItem[];
} | null = null;

async function fetchSymbolQuote(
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
    const data = (await response.json()) as {
      c?: unknown;
      dp?: unknown;
    };
    const price = typeof data.c === "number" && Number.isFinite(data.c) && data.c > 0 ? data.c : null;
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

export async function GET(): Promise<Response> {
  const now = Date.now();
  if (cachedPayload && cachedPayload.expiresAt > now) {
    return Response.json(
      {
        live: cachedPayload.live,
        updatedAt: cachedPayload.updatedAt,
        quotes: cachedPayload.quotes,
      },
      { headers: { "Cache-Control": "public, max-age=30, stale-while-revalidate=60" } },
    );
  }

  const apiKey = process.env.FINNHUB_API_KEY?.trim();
  if (!apiKey) {
    return Response.json(
      {
        live: false,
        updatedAt: new Date(now).toISOString(),
        quotes: [...FALLBACK_QUOTES],
      },
      { headers: { "Cache-Control": "public, max-age=30" } },
    );
  }

  const results = await Promise.all(
    SYMBOLS.map((symbol) => fetchSymbolQuote(symbol, apiKey)),
  );
  const quotes = SYMBOLS.map((symbol, idx) => {
    const liveItem = results[idx];
    if (liveItem) return liveItem;
    return FALLBACK_QUOTES[idx];
  });
  const live = results.some((item) => item !== null);
  const updatedAt = new Date(now).toISOString();

  cachedPayload = {
    expiresAt: now + CACHE_TTL_MS,
    live,
    updatedAt,
    quotes,
  };

  return Response.json(
    { live, updatedAt, quotes },
    { headers: { "Cache-Control": "public, max-age=30, stale-while-revalidate=60" } },
  );
}
