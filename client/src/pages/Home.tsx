import type { Quote } from "@shared/data";
import { useEffect, useState } from "react";
import { CountdownTimer } from "@/components/CountdownTimer";
import { EconomicMetrics } from "@/components/EconomicMetrics";
import { GovernmentMetrics } from "@/components/GovernmentMetrics";
import { NewsFeed } from "@/components/NewsFeed";
import { SourceStatus } from "@/components/SourceStatus";
import { TrumpQuote } from "@/components/TrumpQuote";
import { Button } from "@/components/ui/button";
import { pickQuote } from "@/lib/quotes";
import { useDashboardData } from "@/lib/useDashboardData";

export default function Home() {
  const { data, failed, reload } = useDashboardData();
  const [quote, setQuote] = useState<Quote | null>(null);
  const isLoading = !data && !failed;

  useEffect(() => {
    // Keep the quote being read when the data refreshes.
    if (data) setQuote((current) => current ?? pickQuote(data.quotes));
  }, [data]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-red-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 container mx-auto px-4 py-8 md:py-12 max-w-7xl">
        <div className="mb-12">
          <CountdownTimer />
        </div>

        {failed && (
          <div role="alert" className="mb-8 flex flex-wrap items-center gap-4 rounded border border-amber-500/40 bg-slate-900 p-4 text-amber-300">
            Could not load the latest data. Check your connection.
            <Button size="sm" onClick={() => void reload()}>Retry</Button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 space-y-8">
            <EconomicMetrics metrics={data?.economy ?? []} isLoading={isLoading} />
            <GovernmentMetrics metrics={data?.government ?? []} isLoading={isLoading} />
            <TrumpQuote
              quote={quote}
              isLoading={isLoading}
              onRefresh={() => setQuote(pickQuote(data?.quotes ?? [], quote?.id))}
            />
            {data && <SourceStatus data={data} />}
          </div>

          <div className="lg:col-span-2">
            <NewsFeed articles={data?.news ?? []} isLoading={isLoading} />
          </div>
        </div>

        <footer className="mt-16 pt-8 border-t border-slate-700/50 text-center text-slate-400 text-xs space-y-2">
          <p>
            Data sources: FRED®, U.S. Treasury, Federal Register, The
            Conversation, ProPublica, KFF Health News, What Does Trump Think
          </p>
          <p>
            TrumpWatch is an independent project. It is not affiliated with or
            endorsed by the U.S. government, Donald Trump, or any political
            organization.
          </p>
          <p className="space-x-4">
            <a href="./privacy.html" className="underline">Privacy policy</a>
            <a href="https://github.com/waltersimf/TrumpWatch" className="underline">Source code</a>
          </p>
        </footer>
      </div>
    </div>
  );
}
