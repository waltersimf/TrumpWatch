/**
 * News service: collects Trump-related headlines from the open sources in
 * newsSources.ts and caches them in the database.
 */

import { isTrumpRelatedNewsArticle, updateApiStatus, upsertNewsArticle } from "../db";
import { NEWS_SOURCES } from "./newsSources";
import { isValidNewsArticleUrl } from "./newsUrl";
import { singleFlight } from "./singleFlight";

export const NEWS_API_NAME = "News";

export const fetchPoliticalNews = singleFlight(async () => {
  const results = await Promise.allSettled(
    NEWS_SOURCES.map(async ({ name, load }) => {
      const items = await load();
      if (items.length === 0) throw new Error("the feed is empty");
      for (const item of items) {
        if (isValidNewsArticleUrl(item.url) && isTrumpRelatedNewsArticle(item)) {
          await upsertNewsArticle({ ...item, source: name });
        }
      }
    })
  );

  const errors = results.flatMap((result, index) =>
    result.status === "rejected"
      ? [`${NEWS_SOURCES[index].name}: ${result.reason?.message ?? result.reason}`]
      : []
  );
  if (errors.length === 0) {
    await updateApiStatus(NEWS_API_NAME, "healthy");
    return;
  }
  console.error("[News] Some sources were not refreshed:", errors);
  await updateApiStatus(
    NEWS_API_NAME,
    errors.length < results.length ? "degraded" : "failed",
    errors.join("; ")
  );
});
