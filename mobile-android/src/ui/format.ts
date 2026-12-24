import type { DashboardSnapshot, MetricCard, NewsArticle } from '../data/transform';
import { language, strings, type Language } from './i18n';

const LOCALES: Record<Language, string> = { uk: 'uk-UA', en: 'en-US' };

function parseDate(value: string | null | undefined): Date | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDateTime(value: string | null, lang: Language = language): string {
  const date = parseDate(value);
  if (!date) return '';
  return date.toLocaleString(LOCALES[lang], {
    day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
  });
}

export function formatPercent(share: number, lang: Language = language): string {
  const digits = { minimumFractionDigits: 1, maximumFractionDigits: 1 };
  return `${(share * 100).toLocaleString(LOCALES[lang], digits)}%`;
}

/** Metric values arrive as en-US strings ("24,665.2"), so convert them back first. */
export function formatMetric(metric: MetricCard, lang: Language = language): string | null {
  if (metric.value === null) return null;
  const value = Number(metric.value.replace(/,/g, ''));
  if (!Number.isFinite(value)) return metric.value;

  const number = (input: number, digits: number) =>
    input.toLocaleString(LOCALES[lang], { minimumFractionDigits: digits, maximumFractionDigits: digits });
  const unit = metric.unit?.toLowerCase() ?? '';
  const { trillion, million } = strings[lang];

  if (unit === 'percent') return `${number(value, metric.key === 'DGS10' ? 2 : 1)}%`;
  if (unit.startsWith('billions')) return `$${number(value / 1000, 2)} ${trillion}`;
  if (unit.startsWith('trillions')) return `$${number(value, 2)} ${trillion}`;
  if (unit.startsWith('millions')) return `${number(value, 1)} ${million}`;
  return number(value, 1);
}

/** Shows the period an observation covers: a quarter, a month or a day. */
export function formatPeriod(metric: MetricCard, lang: Language = language): string {
  const date = parseDate(metric.date);
  if (!date) return '';
  const year = date.getUTCFullYear();
  if (metric.key === 'GDPC1') {
    const quarter = Math.floor(date.getUTCMonth() / 3) + 1;
    return lang === 'uk' ? `${quarter} кв. ${year}` : `Q${quarter} ${year}`;
  }
  const isMonthly = ['UNRATE', 'CPIAUCSL', 'POPULATION_ESTIMATE'].includes(metric.key);
  return date.toLocaleDateString(LOCALES[lang], {
    ...(isMonthly ? {} : { day: 'numeric' as const }),
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function filterNews(articles: NewsArticle[], query: string): NewsArticle[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return articles;
  return articles.filter((article) =>
    [article.title, article.description, article.summary, article.source].some((text) =>
      text?.toLowerCase().includes(needle)
    )
  );
}

/**
 * The backend sleeps without visitors. Its first response is then the old data,
 * while that same request makes it start collecting new data.
 */
export function isServerDataStale(snapshot: DashboardSnapshot, now = Date.now()): boolean {
  if (snapshot.source !== 'live') return false;
  const fetched = parseDate(snapshot.apiStatus.newsApi?.lastSuccessfulFetch);
  return fetched !== null && now - fetched.getTime() > 60 * 60 * 1000;
}
