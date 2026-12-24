import { describe, expect, it } from 'vitest';
import { brokenLinkReportUrl, normalizeDashboard, pickQuote } from './transform';

const file = {
  generatedAt: '2026-12-24T08:17:00.000Z',
  economy: [{ key: 'GDPC1', name: 'Real GDP', value: '24270.599', unit: 'Billions of Dollars', date: '2026-07-01' }],
  government: [{ key: 'FEDERAL_DEBT', name: 'Debt', value: '40.87', unit: 'Trillions of USD', date: '2026-12-22' }],
  news: [
    { title: 'Trump signs order', description: null, url: 'https://news.org/a', source: 'ProPublica', publishedAt: '2026-12-23T10:00:00.000Z' },
    { title: 'Unsafe', url: 'javascript:alert(1)' },
    null,
  ],
  quotes: [{ id: 'a', text: 'One' }, { id: 'b', text: 'Two' }, { id: 'c' }],
};

describe('published data file', () => {
  it('becomes a snapshot with the time the data was collected', () => {
    const snapshot = normalizeDashboard(file);
    expect(snapshot).toMatchObject({ source: 'live', updatedAt: file.generatedAt });
    expect(snapshot.metrics.map((metric) => metric.key)).toEqual(['UNRATE', 'CPIAUCSL', 'GDPC1', 'DGS10']);
    expect(snapshot.metrics[0].value).toBeNull();
    expect(snapshot.metrics[2]).toMatchObject({ value: '24,270.6', date: '2026-07-01' });
    expect(snapshot.governmentMetrics).toEqual([
      { key: 'FEDERAL_DEBT', label: 'Debt', value: '40.87', unit: 'Trillions of USD', date: '2026-12-22' },
    ]);
  });

  it('drops unusable news and quotes', () => {
    const snapshot = normalizeDashboard(file);
    expect(snapshot.news.map((article) => article.url)).toEqual(['https://news.org/a']);
    expect(snapshot.quotes).toHaveLength(2);
  });

  it('rejects a response that is not the data file', () => {
    for (const payload of [null, {}, 'text', { generatedAt: 'soon' }]) {
      expect(() => normalizeDashboard(payload)).toThrow('incomplete');
    }
  });
});

describe('quotes', () => {
  const quotes = [{ id: 'a', text: 'One' }, { id: 'b', text: 'Two' }];
  it('picks another quote when there is one', () => {
    expect(pickQuote(quotes, 'a')?.id).toBe('b');
    expect(pickQuote([quotes[0]], 'a')?.id).toBe('a');
    expect(pickQuote([])).toBeNull();
  });
});

it('prefills a broken link report', () => {
  const url = new URL(brokenLinkReportUrl({ title: 'A & B #1', url: 'https://news.org/?a=1&b=2' }));
  expect(url.searchParams.get('title')).toBe('Broken link: A & B #1');
  expect(url.searchParams.get('body')).toBe('https://news.org/?a=1&b=2');
});
