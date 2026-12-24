import type { Metric } from "@shared/data";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface MetricCardProps {
  metric: Metric;
  value?: string;
  color: string;
}

export function MetricCard({ metric, value = metric.value, color }: MetricCardProps) {
  return (
    <Card className="min-w-0 overflow-hidden bg-slate-800/50 border-slate-700 hover:border-slate-600 transition-colors p-4">
      <div className="space-y-3">
        <p className="text-slate-300 text-sm font-medium leading-snug break-words">{metric.name}</p>
        <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-1">
          <span className={`min-w-0 break-all text-2xl font-bold leading-none tracking-tight tabular-nums ${color}`}>
            {value}
          </span>
          <span className="min-w-0 max-w-full break-words text-xs leading-snug text-slate-500">{metric.unit}</span>
        </div>
        <div className="space-y-1 text-xs leading-snug">
          <p className="text-slate-400">
            Source data: {new Date(metric.date).toLocaleDateString(undefined, { timeZone: "UTC" })}
          </p>
          <a
            href={metric.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sky-400 hover:underline block truncate"
          >
            View source ↗
          </a>
        </div>
      </div>
    </Card>
  );
}

export function MetricSkeletons({ count }: { count: number }) {
  return Array.from({ length: count }, (_, index) => (
    <Card key={index} className="p-4 bg-slate-800/50 border-slate-700">
      <Skeleton className="h-6 w-32 bg-slate-700" />
      <Skeleton className="h-8 w-24 bg-slate-700" />
      <Skeleton className="h-4 w-20 bg-slate-700" />
    </Card>
  ));
}
