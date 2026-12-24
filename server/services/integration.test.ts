import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { newsArticles } from "../../drizzle/schema";
import { getDb, getLatestNewsArticles, getRandomQuote, getLatestEconomicMetrics, upsertNewsArticle } from "../db";

describe("TrumpWatch Integration & Data Flow Tests", () => {
  const url = "https://www.propublica.org/article/trump-integration-" + Date.now();
  const legacyUrl = url + "-legacy";

  beforeAll(async () => {
    const article = { title: "Trump integration article", publishedAt: new Date() };
    await upsertNewsArticle({ ...article, url, source: "ProPublica" });
    await upsertNewsArticle({ ...article, url: legacyUrl, source: "Some NewsAPI outlet" });
  });

  afterAll(async () => {
    const db = await getDb();
    for (const item of [url, legacyUrl]) await db?.delete(newsArticles).where(eq(newsArticles.url, item));
  });

  it("hides articles from sources that are no longer used", async () => {
    const urls = (await getLatestNewsArticles(50)).map((article) => article.url);
    expect(urls).toContain(url);
    expect(urls).not.toContain(legacyUrl);
  });

  it("should retrieve persisted Trump-specific news articles without fabrication", async () => {
    const articles = await getLatestNewsArticles(10);
    expect(articles.length).toBeGreaterThan(0);
    
    for (const article of articles) {
      const text = (article.title + " " + (article.description || "")).toLowerCase();
      expect(text.includes("trump") || text.includes("donald trump")).toBe(true);
      expect(article.url).toBeDefined();
      expect(article.source).toBeDefined();
    }
  });

  it("should provide a verified quote or an explicit unavailable state when upstream API is unreachable", async () => {
    const quote = await getRandomQuote();
    if (quote) {
      expect(quote.quoteText.trim().length).toBeGreaterThan(0);
      expect(quote.quoteText.toLowerCase()).not.toContain("fallback");
    } else {
      expect(quote).toBeUndefined();
    }
  });

  it("should successfully retrieve economic metrics", async () => {
    const metrics = await getLatestEconomicMetrics();
    expect(Array.isArray(metrics)).toBe(true);
  });
});
