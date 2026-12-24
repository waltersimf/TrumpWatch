import type { Article } from "./data";

/** Opens a prefilled issue; nothing is sent until the reader submits it on GitHub. */
export function brokenLinkReportUrl({ title, url }: Pick<Article, "title" | "url">): string {
  const query = new URLSearchParams({ title: `Broken link: ${title}`, body: url });
  return `https://github.com/waltersimf/TrumpWatch/issues/new?${query}`;
}
