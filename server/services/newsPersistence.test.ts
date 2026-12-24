import { afterEach, describe, it, expect } from "vitest";
import { eq } from "drizzle-orm";
import { getDb, upsertNewsArticle, getLatestNewsArticles } from "../db";
import { newsArticles } from "../../drizzle/schema";

const createdUrls: string[] = [];

afterEach(async () => {
  const db = await getDb();
  if (db) {
    for (const url of createdUrls) {
      await db.delete(newsArticles).where(eq(newsArticles.url, url));
    }
  }
  createdUrls.length = 0;
});
describe("News Persistence & Placeholder Rejection Integration Tests", () => {
  it("rejects upserting placeholder URLs and preserves valid ones", async () => {
    const invalidUrl = "https://example.com/fake-trump-news-" + Date.now();
    const validUrl = "https://www.reuters.com/world/us/trump-real-policy-" + Date.now();
    createdUrls.push(validUrl);

    const insertedInvalid = await upsertNewsArticle({
      title: "Fake placeholder article",
      description: "Should not be persisted",
      url: invalidUrl,
      source: "TestNews",
      publishedAt: new Date(),
    });

    expect(insertedInvalid).toBe(false);

    const insertedValid = await upsertNewsArticle({
      title: "Real Trump Policy Announcement",
      description: "Should be successfully persisted",
      url: validUrl,
      source: "ProPublica",
      publishedAt: new Date(),
    });

    expect(insertedValid).toBe(true);

    const articles = await getLatestNewsArticles(10);
    const foundValid = articles.find((a) => a.url === validUrl);
    const foundInvalid = articles.find((a) => a.url === invalidUrl);

    expect(foundValid).toBeDefined();
    expect(foundInvalid).toBeUndefined();
  });
});
