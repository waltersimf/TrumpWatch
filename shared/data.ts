/** The file the collector publishes at /data.json. The site and the app read it. */
export interface DashboardData {
  generatedAt: string;
  sources: Record<SourceName, SourceStatus>;
  economy: Metric[];
  government: Metric[];
  news: Article[];
  quotes: Quote[];
}

export type SourceName = "fred" | "treasury" | "news";

/** "partial" and "failed" sources keep the last values they returned. */
export type SourceStatus = "ok" | "partial" | "failed";

export interface Metric {
  key: string;
  name: string;
  value: string;
  unit: string;
  date: string;
  sourceUrl: string;
}

export interface Article {
  title: string;
  description: string | null;
  url: string;
  source: string;
  publishedAt: string;
}

export interface Quote {
  id: string;
  text: string;
}
