import { useState } from "react";
import type { Article } from "@shared/data";
import { brokenLinkReportUrl } from "@shared/links";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { ExternalLink, Flag, Search } from "lucide-react";

const PAGE_SIZE = 20;

export function NewsFeed({ articles, isLoading }: { articles: Article[]; isLoading: boolean }) {
  const [searchQuery, setSearchQuery] = useState("");
  const needle = searchQuery.trim().toLowerCase();
  const visibleArticles = needle
    ? articles.filter((article) =>
        `${article.title} ${article.description ?? ""} ${article.source}`.toLowerCase().includes(needle)
      )
    : articles.slice(0, PAGE_SIZE);

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-white mb-6">Political News</h2>

      {/* Search Bar */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-3 h-5 w-5 text-slate-500" />
        <Input
          placeholder="Search news articles..."
          value={searchQuery}
          aria-label="Search news articles"
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10 bg-slate-800 border-slate-700 text-white placeholder-slate-500"
        />
      </div>

      {/* News Articles */}
      <div className="space-y-4">
        {isLoading ? (
          // Loading Skeletons
          Array.from({ length: 5 }).map((_, i) => (
            <Card
              key={i}
              className="bg-slate-800/50 border-slate-700 p-4 space-y-3"
            >
              <Skeleton className="h-6 w-3/4 bg-slate-700" />
              <Skeleton className="h-4 w-full bg-slate-700" />
              <Skeleton className="h-4 w-2/3 bg-slate-700" />
            </Card>
          ))
        ) : visibleArticles.length === 0 ? (
          <Card className="bg-slate-800/50 border-slate-700 p-8 text-center">
            <p className="text-slate-400">No articles found</p>
          </Card>
        ) : (
          visibleArticles.map((article) => (
            <Card
              key={article.url}
              className="bg-slate-800/50 border-slate-700 hover:border-slate-600 transition-colors overflow-hidden"
            >
              <div className="p-4 space-y-3">
                {/* Header */}
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-white leading-tight mb-2 line-clamp-2">
                      {article.title}
                    </h3>
                    <div className="flex items-center gap-2 text-xs text-slate-400 flex-wrap">
                      <span className="px-2 py-1 bg-red-500/20 text-red-400 rounded">
                        {article.source}
                      </span>
                      <span className="text-slate-500">
                        {new Date(article.publishedAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <a
                    href={article.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open ${article.source} article: ${article.title}`}
                    className="flex-shrink-0 text-blue-500 hover:text-blue-400 transition-colors"
                  >
                    <ExternalLink className="h-5 w-5" />
                  </a>
                </div>

                {article.description && (
                  <p className="text-sm text-slate-300 line-clamp-2">
                    {article.description}
                  </p>
                )}

                <div className="flex items-center justify-end border-t border-slate-700/60 pt-3">
                  <a
                    href={brokenLinkReportUrl(article)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 py-1 text-xs text-slate-400 hover:text-red-300"
                  >
                    <Flag className="h-3.5 w-3.5" />
                    Report broken link on GitHub
                  </a>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      {/* Data Source Info */}
      <div className="text-slate-500 text-xs mt-4 p-3 bg-slate-900/50 rounded border border-slate-700">
        Headlines from the Federal Register, The Conversation, ProPublica and
        KFF Health News. Articles belong to their publishers.
      </div>
    </div>
  );
}
