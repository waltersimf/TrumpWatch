import { describe, expect, it } from 'vitest';
import { buildLiveCountdown, normalizeDashboardPayload, normalizeNews } from '../data/transform';
import { filterNews, formatMetric, formatPercent, formatPeriod, isServerDataStale } from './format';
import { daysLabel, languageFor, strings } from './i18n';

const metric = (key: string, value: string | null, unit: string, date: string) => ({ key, label: key, value, unit, date });
const plain = (text: string | null) => text?.replace(/[\u00a0\u202f]/g, ' ');

describe('live countdown', () => {
  it('splits the remaining time and reports progress', () => {
    const countdown = buildLiveCountdown(Date.parse('2029-01-19T15:58:57.000Z'));
    expect(countdown).toMatchObject({ days: 1, hours: 1, minutes: 1, seconds: 3 });
    expect(countdown.progress).toBeCloseTo(0.9993, 4);
  });

  it('stops at zero after the term ends', () => {
    expect(buildLiveCountdown(Date.parse('2030-01-01T00:00:00Z'))).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 0, progress: 1 });
  });
});

describe('metric formatting', () => {
  it('formats each unit for both languages', () => {
    const gdp = metric('GDPC1', '24,665.2', 'Billions of Chained 2017 Dollars', '2026-07-01');
    expect(formatMetric(gdp, 'en')).toBe('$24.67 trn');
    expect(plain(formatMetric(gdp, 'uk'))).toBe('$24,67 трлн');
    expect(formatMetric(metric('UNRATE', '4', 'Percent', '2026-11-01'), 'en')).toBe('4.0%');
    expect(formatMetric(metric('DGS10', '4.99', 'Percent', '2026-12-17'), 'en')).toBe('4.99%');
    expect(formatMetric(metric('CPIAUCSL', '337.2', 'Index', '2026-11-01'), 'en')).toBe('337.2');
    expect(formatMetric(metric('FEDERAL_DEBT', '40.87', 'Trillions of USD', '2026-12-22'), 'en')).toBe('$40.87 trn');
    expect(plain(formatMetric(metric('POPULATION_ESTIMATE', '343.2', 'Millions', '2026-11-01'), 'uk'))).toBe('343,2 млн');
    expect(formatMetric(metric('UNRATE', null, 'Percent', '2026-11-01'), 'en')).toBeNull();
  });

  it('uses the local decimal separator for percentages', () => {
    expect(formatPercent(0.4813, 'uk')).toBe('48,1%');
    expect(formatPercent(0.4813, 'en')).toBe('48.1%');
  });

  it('shows the period without shifting it into another time zone', () => {
    expect(formatPeriod(metric('GDPC1', '1', '', '2026-07-01'), 'uk')).toBe('3 кв. 2026');
    expect(formatPeriod(metric('UNRATE', '1', '', '2026-11-01'), 'en')).toBe('Nov 2026');
    expect(formatPeriod(metric('DGS10', '1', '', '2026-12-17'), 'en')).toBe('Dec 17, 2026');
    expect(formatPeriod(metric('DGS10', '1', '', ''), 'en')).toBe('');
  });
});

describe('news', () => {
  const news = normalizeNews([
    { id: 1, title: 'Tariff news', url: 'https://a.news/1', source: 'Reuters' },
    { id: 2, title: 'Other', url: 'https://a.news/2', summary: 'About TARIFFS' },
    { id: 3, title: 'Unsafe', url: 'javascript:alert(1)' },
  ]);

  it('drops links that are not web addresses', () => {
    expect(news.map((article) => article.id)).toEqual([1, 2]);
  });

  it('shows descriptions as plain text', () => {
    const [article] = normalizeNews([{ id: 1, title: 'A &amp; B', url: 'https://a.news/1', description: '<p>Costs < $5 &quot;now&quot;</p>' }]);
    expect(article).toMatchObject({ title: 'A & B', description: 'Costs < $5 "now"', summary: null });
  });

  it('searches titles, summaries and sources', () => {
    expect(filterNews(news, ' tariff ')).toHaveLength(2);
    expect(filterNews(news, 'reuters')).toHaveLength(1);
    expect(filterNews(news, '')).toHaveLength(2);
  });
});

describe('server freshness', () => {
  const now = Date.parse('2026-12-24T07:30:00Z');
  const snapshot = (lastSuccessfulFetch: string) =>
    normalizeDashboardPayload({ result: { data: { json: { apiStatus: { newsApi: { status: 'healthy', lastSuccessfulFetch } } } } } }, now);

  it('detects a backend that has just been woken up', () => {
    expect(isServerDataStale(snapshot('2026-12-19T03:02:26Z'), now)).toBe(true);
    expect(isServerDataStale(snapshot('2026-12-24T07:20:00Z'), now)).toBe(false);
    expect(isServerDataStale({ ...snapshot('2026-12-19T03:02:26Z'), source: 'cache' }, now)).toBe(false);
  });
});

describe('language', () => {
  it('uses Ukrainian only for Ukrainian locales', () => {
    expect(languageFor('uk-UA')).toBe('uk');
    expect(languageFor('en-GB')).toBe('en');
    expect(languageFor(undefined)).toBe('en');
  });

  it('declines days in Ukrainian', () => {
    expect([757, 1, 22, 11, 14, 101, 0].map((days) => daysLabel(days, 'uk'))).toEqual(['днів', 'день', 'дні', 'днів', 'днів', 'день', 'днів']);
  });

  it('has no empty strings', () => {
    for (const table of Object.values(strings)) expect(Object.values(table).every(Boolean)).toBe(true);
  });
});
