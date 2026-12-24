import type { Metric } from "@shared/data";
import { formatMetricValue } from "@shared/metricFormatting";
import { MetricCard, MetricSkeletons } from "./MetricCard";

const COLORS: Record<string, string> = {
  UNRATE: "text-red-500",
  CPIAUCSL: "text-blue-500",
  GDPC1: "text-green-500",
  DGS10: "text-yellow-500",
};

export function EconomicMetrics({ metrics, isLoading }: { metrics: Metric[]; isLoading: boolean }) {
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-white mb-6">Economic Metrics</h2>
      <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1">
        {isLoading ? (
          <MetricSkeletons count={4} />
        ) : metrics.length === 0 ? (
          <p className="text-sm text-slate-400">Economic data is not available right now.</p>
        ) : (
          metrics.map((metric) => (
            <MetricCard
              key={metric.key}
              metric={metric}
              value={formatMetricValue(metric.value)}
              color={COLORS[metric.key] ?? "text-white"}
            />
          ))
        )}
      </div>
      <p className="text-slate-500 text-xs mt-4 p-3 bg-slate-900/50 rounded border border-slate-700">
        This product uses the FRED® API but is not endorsed or certified by the
        Federal Reserve Bank of St. Louis.
      </p>
    </div>
  );
}
