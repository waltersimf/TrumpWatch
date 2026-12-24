/**
 * Where the news comes from.
 *
 * Every source either is a U.S. government publication or lets others reuse its
 * work with credit and a link. The app shows a headline, a short teaser and a
 * link, never the article. Check a publisher's terms before adding it here.
 */

import { XMLParser } from "fast-xml-parser";

export interface NewsItem {
  title: string;
  description: string | null;
  url: string;
  publishedAt: Date;
}

export interface NewsSource {
  name: string;
  load: () => Promise<NewsItem[]>;
}

const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "@", parseTagValue: false });

async function get(url: string): Promise<Response> {
  const response = await fetch(url, {
    headers: { "User-Agent": "TrumpWatch/1.1" },
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response;
}

const list = (value: any): any[] => (value === undefined || value === "" ? [] : [value].flat());

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", hellip: "…",
  ndash: "–", mdash: "—", lsquo: "‘", rsquo: "’", ldquo: "“", rdquo: "”",
};

function decodeEntities(text: string): string {
  return text.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (match, code: string) => {
    if (code[0] !== "#") return NAMED_ENTITIES[code.toLowerCase()] ?? match;
    const point = /^#x/i.test(code) ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
    return point > 0 && point <= 0x10ffff ? String.fromCodePoint(point) : match;
  });
}

/** Text of an RSS or Atom element, without markup. */
function text(value: any): string {
  const raw = typeof value === "object" && value !== null ? value["#text"] : value;
  return decodeEntities(String(raw ?? "").replace(/<[^>]+>/g, " ")).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function teaser(value: string): string | null {
  if (value.length <= 280) return value || null;
  return `${value.slice(0, 280).replace(/\s+\S*$/, "")}…`;
}

export function parseFeed(xml: string, options: { headlinesOnly?: boolean } = {}): NewsItem[] {
  const root = parser.parse(xml);
  const entries = [...list(root.rss?.channel?.item), ...list(root.feed?.entry)];

  return entries.flatMap((entry): NewsItem[] => {
    const atomLink = list(entry.link).find((link) => typeof link === "object" && (link["@rel"] ?? "alternate") === "alternate");
    const url = atomLink?.["@href"] ?? text(entry.link);
    const title = text(entry.title);
    const publishedAt = new Date(text(entry.pubDate ?? entry.published ?? entry.updated));
    if (!title || !url || Number.isNaN(publishedAt.getTime())) return [];
    return [{
      title,
      description: options.headlinesOnly ? null : teaser(text(entry.description ?? entry.summary)),
      url,
      publishedAt,
    }];
  });
}

const FEDERAL_REGISTER_URL = `https://www.federalregister.gov/api/v1/documents.json?${new URLSearchParams([
  ["per_page", "20"],
  ["order", "newest"],
  ["conditions[type][]", "PRESDOCU"],
  ["conditions[president][]", "donald-trump"],
  ...["title", "html_url", "publication_date", "signing_date", "subtype", "executive_order_number"].map(
    (field) => ["fields[]", field]
  ),
])}`;

interface PresidentialDocument {
  title: string;
  html_url: string;
  publication_date: string;
  signing_date: string | null;
  subtype: string | null;
  executive_order_number: string | null;
}

export function toNewsItem(document: PresidentialDocument): NewsItem {
  const kind = document.subtype ?? "Presidential document";
  const label = document.executive_order_number ? `${kind} ${document.executive_order_number}` : kind;
  const signed = document.signing_date
    ? ` on ${new Date(document.signing_date).toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" })}`
    : "";
  return {
    title: `${label}: ${document.title}`,
    description: `Signed by President Donald Trump${signed}.`,
    url: document.html_url,
    // The register gives a day without a time; noon UTC keeps it on that day
    // in nearly every time zone.
    publishedAt: new Date(`${document.publication_date}T12:00:00Z`),
  };
}

export const NEWS_SOURCES: NewsSource[] = [
  {
    name: "Federal Register",
    load: async () => {
      const body = (await (await get(FEDERAL_REGISTER_URL)).json()) as { results?: PresidentialDocument[] };
      return (body.results ?? []).map(toNewsItem);
    },
  },
  {
    // CC BY-ND; excerpts are allowed with a link to the article.
    name: "The Conversation",
    load: async () => {
      const feeds = await Promise.all(
        ["topics/donald-trump-10206", "us/politics"].map(async (path) =>
          parseFeed(await (await get(`https://theconversation.com/${path}/articles.atom`)).text())
        )
      );
      return feeds.flat();
    },
  },
  {
    // Articles must not be republished automatically, so only the headline is used.
    name: "ProPublica",
    load: async () =>
      parseFeed(await (await get("https://www.propublica.org/feeds/propublica/main")).text(), { headlinesOnly: true }),
  },
  {
    // CC BY-NC-ND; use in whole or in part with credit and a link.
    name: "KFF Health News",
    load: async () => parseFeed(await (await get("https://kffhealthnews.org/feed/")).text()),
  },
];

export const NEWS_SOURCE_NAMES = NEWS_SOURCES.map((source) => source.name);
