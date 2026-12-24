import { describe, expect, it } from 'vitest';
import { buildLiveCountdown } from '../data/transform';
import { filterNews, formatMetric, formatPercent, formatPeriod, isOutdated } from './format';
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

describe('news search', () => {
  const article = { title: 'Tariff news', description: null, url: 'https://a.news/1', source: 'ProPublica', publishedAt: null };
  const news = [article, { ...article, title: 'Other', description: 'About TARIFFS', source: 'KFF Health News' }];

  it('covers titles, descriptions and sources', () => {
    expect(filterNews(news, ' tariff ')).toHaveLength(2);
    expect(filterNews(news, 'propublica')).toHaveLength(1);
    expect(filterNews(news, '')).toHaveLength(2);
  });
});

it('notices when the hourly collection has stopped', () => {
  const now = Date.parse('2026-12-24T08:00:00Z');
  expect(isOutdated({ updatedAt: '2026-12-23T07:00:00Z' }, now)).toBe(true);
  expect(isOutdated({ updatedAt: '2026-12-24T05:00:00Z' }, now)).toBe(false);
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
