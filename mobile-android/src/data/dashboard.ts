import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  buildCountdown,
  extractQuoteRefreshResult,
  normalizeDashboardPayload,
  normalizeNews,
  normalizeVerifiedQuote,
  type DashboardSnapshot,
  type NewsArticle,
  type QuoteRefreshResult,
} from './transform';
import { PRODUCTION_BASE_URL } from '../config/production';

export type { DashboardSnapshot, MetricCard } from './transform';

// Bump this whenever the live dashboard contract is repaired so an existing
// installation never reuses an incomplete cached response from an older APK.
const CACHE_KEY = 'trumpwatch.dashboard.snapshot.v5';
const DASHBOARD_API_BASE_URL = PRODUCTION_BASE_URL;
// The backend can be asleep and needs time to start.
const REQUEST_TIMEOUT_MS = 30_000;

function trpcUrl(procedure: string, input?: Record<string, unknown>) {
  const inputParam = input ? `?input=${encodeURIComponent(JSON.stringify({ json: input }))}` : '?input=%7B%22json%22%3Anull%7D';
  return `${DASHBOARD_API_BASE_URL}/api/trpc/${procedure}${inputParam}`;
}

type TrpcEnvelope = { result?: { data?: { json?: unknown } } };

async function request(url: string, init?: RequestInit): Promise<TrpcEnvelope> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(url, { ...init, signal: controller.signal });
    if (!response.ok) throw new Error(`Сервер повернув помилку ${response.status}.`);
    return await response.json() as TrpcEnvelope;
  } finally {
    clearTimeout(timer);
  }
}

function requestEnvelope(procedure: string, input?: Record<string, unknown>) {
  return request(trpcUrl(procedure, input), { headers: { Accept: 'application/json' } });
}

function mutate(procedure: string, input: Record<string, unknown> | null) {
  return request(`${DASHBOARD_API_BASE_URL}/api/trpc/${procedure}`, {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({ json: input }),
  });
}

/** The last snapshot stored on this device, or null when there is none. */
export async function readCache(): Promise<DashboardSnapshot | null> {
  const raw = await AsyncStorage.getItem(CACHE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as DashboardSnapshot;
    if ((!parsed.metrics?.some((metric) => metric.value) && !parsed.news?.length && !parsed.quote) || (parsed.quote && !normalizeVerifiedQuote(parsed.quote))) {
      await AsyncStorage.removeItem(CACHE_KEY);
      return null;
    }
    return { ...parsed, countdown: buildCountdown(), source: 'cache', governmentMetrics: parsed.governmentMetrics ?? [], news: parsed.news ?? [], quote: parsed.quote ?? null, notifications: parsed.notifications ?? [], apiStatus: parsed.apiStatus ?? { fred: null, newsApi: null, quotesApi: null, dataGov: null } };
  } catch { await AsyncStorage.removeItem(CACHE_KEY); return null; }
}

export async function getDashboardSnapshot(): Promise<DashboardSnapshot> {
  try {
    const snapshot = normalizeDashboardPayload(await requestEnvelope('dashboard.getDashboardData'));
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(snapshot));
    return snapshot;
  } catch (error) {
    const cached = await readCache();
    if (cached) return cached;
    throw error instanceof Error ? error : new Error('Неможливо отримати дані TrumpWatch.');
  }
}

export async function getCachedDashboardSnapshot(): Promise<DashboardSnapshot> {
  const cached = await readCache();
  return cached ?? { countdown: buildCountdown(), metrics: [], governmentMetrics: [], news: [], quote: null, notifications: [], apiStatus: { fred: null, newsApi: null, quotesApi: null, dataGov: null }, updatedAt: new Date().toISOString(), source: 'cache' };
}

export async function fetchNews(limit = 30): Promise<NewsArticle[]> {
  const envelope = await requestEnvelope('dashboard.getNews', { limit });
  return normalizeNews(envelope.result?.data?.json);
}

export async function refreshQuote(currentId?: number): Promise<QuoteRefreshResult> {
  const input = currentId === undefined ? null : { currentId };
  return extractQuoteRefreshResult(await mutate('dashboard.refreshQuote', input));
}

export async function reportBrokenLink(article: Pick<NewsArticle, 'id' | 'url'>): Promise<void> {
  await mutate('dashboard.reportBrokenLink', { articleId: article.id, articleUrl: article.url });
}
