import type { Metric } from "@shared/data";
import { MetricCard, MetricSkeletons } from "./MetricCard";

export function GovernmentMetrics({ metrics, isLoading }: { metrics: Metric[]; isLoading: boolean }) {
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-white mb-6">Government Open Data</h2>
      <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1">
        {isLoading ? (
          <MetricSkeletons count={3} />
        ) : metrics.length === 0 ? (
          <p className="text-sm text-slate-400">Government data is not available right now.</p>
        ) : (
          metrics.map((metric) => <MetricCard key={metric.key} metric={metric} color="text-sky-400" />)
        )}
      </div>
      <p className="text-slate-500 text-xs mt-4 p-3 bg-slate-900/50 rounded border border-slate-700">
        Debt and spending: U.S. Treasury Fiscal Data. Population: U.S. Bureau of
        Economic Analysis via FRED.
      </p>
    </div>
  );
}
