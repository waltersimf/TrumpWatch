import { useEffect, useState } from "react";
import type { Quote as QuoteData } from "@shared/data";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Copy, Check, Quote, RefreshCw } from "lucide-react";
import { copyTextToClipboard } from "@/lib/clipboard";

interface TrumpQuoteProps {
  quote: QuoteData | null;
  isLoading: boolean;
  onRefresh: () => void;
}

export function TrumpQuote({ quote, isLoading, onRefresh }: TrumpQuoteProps) {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");

  useEffect(() => setCopyState("idle"), [quote]);

  const handleCopy = async () => {
    if (!quote) return;
    const copied = await copyTextToClipboard(quote.text);
    setCopyState(copied ? "copied" : "failed");
  };

  return (
    <Card className="bg-gradient-to-br from-slate-800 to-slate-900 border-blue-500/30 p-6 md:p-8">
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Quote className="h-6 w-6 text-blue-500" />
          <h2 className="text-2xl font-bold text-white">Trump Quote</h2>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-24 w-full bg-slate-700" />
            <Skeleton className="h-4 w-1/3 bg-slate-700" />
          </div>
        ) : quote ? (
          <>
            <blockquote className="border-l-4 border-blue-500 pl-4 py-2">
              <p className="text-lg md:text-xl text-white italic leading-relaxed">
                "{quote.text}"
              </p>
            </blockquote>

            <div className="flex flex-col gap-4 text-sm text-slate-400 sm:flex-row sm:items-center sm:justify-between">
              <p>
                <span className="text-slate-500">Source:</span> What Does Trump Think
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  onClick={handleCopy}
                  variant="outline"
                  size="sm"
                  aria-label="Copy quote"
                  className="border-blue-500/30 text-blue-400 hover:bg-blue-500/10"
                >
                  {copyState === "copied" ? (
                    <Check className="h-4 w-4 mr-2" />
                  ) : (
                    <Copy className="h-4 w-4 mr-2" />
                  )}
                  {copyState === "copied"
                    ? "Copied"
                    : copyState === "failed"
                      ? "Copy failed"
                      : "Copy"}
                </Button>
                <Button
                  onClick={onRefresh}
                  variant="outline"
                  size="sm"
                  className="border-blue-500/30 text-blue-400 hover:bg-blue-500/10"
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  New Quote
                </Button>
              </div>
            </div>
          </>
        ) : (
          <p className="text-slate-400">No quote is available right now.</p>
        )}
      </div>

      {/* Data Source Info */}
      <div className="text-slate-500 text-xs mt-6 p-3 bg-slate-900/50 rounded border border-slate-700">
        Quotes come from an archive of the What Does Trump Think service, which gives no dates or context.
      </div>
    </Card>
  );
}
