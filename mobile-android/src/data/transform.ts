export type MetricCard = {
  key: string;
  label: string;
  value: string | null;
  unit: string | null;
  date: string | null;
};

export type NewsArticle = {
  title: string;
  description: string | null;
  url: string;
  source: string;
  publishedAt: string | null;
};

export type TrumpQuote = { id: string; text: string };

export type DashboardSnapshot = {
  metrics: MetricCard[];
  governmentMetrics: MetricCard[];
  news: NewsArticle[];
  quotes: TrumpQuote[];
  /** When the data was collected, not when it was downloaded. */
  updatedAt: string;
  source: 'live' | 'cache';
};

const TERM_START = Date.parse('2025-01-20T17:00:00Z');
const TERM_END = Date.parse('2029-01-20T17:00:00Z');

export function buildLiveCountdown(now = Date.now()) {
  const seconds = Math.max(0, Math.floor((TERM_END - now) / 1000));
  return {
    days: Math.floor(seconds / 86400),
    hours: Math.floor((seconds % 86400) / 3600),
    minutes: Math.floor((seconds % 3600) / 60),
    seconds: seconds % 60,
    progress: Math.min(1, Math.max(0, (now - TERM_START) / (TERM_END - TERM_START))),
  };
}

/** Always listed, even without data. The widget shows the first three, in Ukrainian. */
const ECONOMY = [
  ['UNRATE', 'Рівень безробіття'],
  ['CPIAUCSL', 'Індекс споживчих цін'],
  ['GDPC1', 'Реальний ВВП'],
  ['DGS10', 'Дохідність 10-річних облігацій'],
] as const;

type Raw = Record<string, unknown>;

const text = (value: unknown) => (typeof value === 'string' && value.trim() ? value.trim() : null);

function records(value: unknown): Raw[] {
  return Array.isArray(value) ? value.filter((item): item is Raw => Boolean(item) && typeof item === 'object') : [];
}

function formatValue(value: unknown): string | null {
  const raw = text(value);
  if (raw === null) return null;
  const number = Number(raw);
  return Number.isFinite(number) ? number.toLocaleString('en-US', { maximumFractionDigits: 2 }) : raw;
}

function toMetric(key: string, label: string, raw: Raw | undefined): MetricCard {
  return { key, label, value: formatValue(raw?.value), unit: text(raw?.unit), date: text(raw?.date) };
}

/** Checks the file published by the collector (shared/data.ts in the repository). */
export function normalizeDashboard(payload: unknown): DashboardSnapshot {
  const data = (payload ?? {}) as Raw;
  const updatedAt = text(data.generatedAt);
  if (!updatedAt || Number.isNaN(Date.parse(updatedAt))) throw new Error('The data file is incomplete.');

  const economy = records(data.economy);
  return {
    metrics: ECONOMY.map(([key, label]) => toMetric(key, label, economy.find((item) => item.key === key))),
    governmentMetrics: records(data.government)
      .filter((item) => text(item.key) && text(item.name))
      .map((item) => toMetric(String(item.key), String(item.name), item)),
    news: records(data.news)
      .filter((item) => text(item.title) && /^https:\/\//.test(String(item.url)))
      .map((item) => ({
        title: String(item.title), description: text(item.description), url: String(item.url),
        source: text(item.source) ?? '', publishedAt: text(item.publishedAt),
      })),
    quotes: records(data.quotes)
      .filter((item) => text(item.id) && text(item.text))
      .map((item) => ({ id: String(item.id), text: String(item.text) })),
    updatedAt,
    source: 'live',
  };
}

/** A random quote other than the current one, when there is another. */
export function pickQuote(quotes: TrumpQuote[], currentId?: string): TrumpQuote | null {
  const others = quotes.filter((quote) => quote.id !== currentId);
  const pool = others.length ? others : quotes;
  return pool[Math.floor(Math.random() * pool.length)] ?? null;
}

/** Opens a prefilled issue; nothing is sent until the reader submits it on GitHub. */
export function brokenLinkReportUrl({ title, url }: Pick<NewsArticle, 'title' | 'url'>): string {
  const query = `title=${encodeURIComponent(`Broken link: ${title}`)}&body=${encodeURIComponent(url)}`;
  return `https://github.com/waltersimf/TrumpWatch/issues/new?${query}`;
}
