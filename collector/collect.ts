/**
 * Collects everything the site and the app show. A source that fails keeps its
 * previous values, and nothing is shown unless a source returned it.
 */

import type { Article, DashboardData, Metric, SourceStatus } from "../shared/data";
import { ECONOMY, POPULATION, TREASURY } from "./metrics";
import { NEWS_SOURCES, type NewsItem } from "./news";
import quotes from "./quotes.json";

/** The values worth keeping between runs. */
export type State = Pick<DashboardData, "economy" | "government" | "news">;

const NEWS_LIMIT = 60;

type Loader = { key: string; load: (apiKey: string) => Promise<Metric> };

async function settle<T>(names: string[], jobs: Promise<T>[], log: (message: string) => void) {
  const results = await Promise.allSettled(jobs);
  const values = results.map((result, index) => {
    if (result.status === "fulfilled") return result.value;
    log(`${names[index]}: ${result.reason?.message ?? result.reason}`);
    return null;
  });
  const failures = values.filter((value) => value === null).length;
  const status: SourceStatus = failures === 0 ? "ok" : failures < values.length ? "partial" : "failed";
  return { values, status };
}

function merge(order: Loader[], previous: Metric[], loaded: (Metric | null)[]): Metric[] {
  return order.flatMap(({ key }) => loaded.find((item) => item?.key === key) ?? previous.find((item) => item.key === key) ?? []);
}

const isAboutTrump = (item: Pick<NewsItem, "title" | "description">) => /trump/i.test(`${item.title} ${item.description ?? ""}`);

export async function collect(
  previous: State,
  apiKey: string | undefined,
  now = new Date(),
  log: (message: string) => void = console.warn
): Promise<DashboardData> {
  const fredLoaders = [...ECONOMY, POPULATION];
  const requireKey = async (loader: Loader) => {
    if (!apiKey) throw new Error("FRED_API_KEY is not set");
    return loader.load(apiKey);
  };

  const [fred, treasury, news] = await Promise.all([
    settle(fredLoaders.map((item) => item.key), fredLoaders.map(requireKey), log),
    settle(TREASURY.map((item) => item.key), TREASURY.map((item) => item.load()), log),
    settle(
      NEWS_SOURCES.map((item) => item.name),
      NEWS_SOURCES.map(async ({ name, load }): Promise<Article[]> => {
        const items = await load();
        if (items.length === 0) throw new Error("the feed is empty");
        return items
          .filter((item) => item.url.startsWith("https://") && isAboutTrump(item))
          .map((item) => ({ ...item, source: name, publishedAt: item.publishedAt.toISOString() }));
      }),
      log
    ),
  ]);

  const names = new Set(NEWS_SOURCES.map((item) => item.name));
  const articles = new Map<string, Article>();
  for (const article of [...news.values.flatMap((items) => items ?? []), ...previous.news]) {
    if (names.has(article.source) && !articles.has(article.url)) articles.set(article.url, article);
  }

  const metrics = [...fred.values, ...treasury.values];
  return {
    generatedAt: now.toISOString(),
    sources: { fred: fred.status, treasury: treasury.status, news: news.status },
    economy: merge(ECONOMY, previous.economy, metrics),
    government: merge([...TREASURY, POPULATION], previous.government, metrics),
    news: Array.from(articles.values())
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt) || a.url.localeCompare(b.url))
      .slice(0, NEWS_LIMIT),
    quotes,
  };
}
