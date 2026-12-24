import type { DashboardData, SourceStatus as Status } from "@shared/data";
import { Card } from "@/components/ui/card";
import { AlertCircle, CheckCircle, XCircle } from "lucide-react";

const LABELS = { fred: "FRED", treasury: "U.S. Treasury", news: "News" } as const;

const STATUSES: Record<Status, { icon: typeof CheckCircle; color: string; text: string }> = {
  ok: { icon: CheckCircle, color: "text-green-400", text: "up to date" },
  partial: { icon: AlertCircle, color: "text-yellow-400", text: "partly updated" },
  failed: { icon: XCircle, color: "text-red-400", text: "not updated" },
};

export function SourceStatus({ data }: { data: DashboardData }) {
  return (
    <Card className="bg-slate-800/50 border-slate-700 p-4">
      <h2 className="text-sm font-semibold text-white">Data sources</h2>
      <div className="space-y-2">
        {(Object.keys(LABELS) as (keyof typeof LABELS)[]).map((key) => {
          const { icon: Icon, color, text } = STATUSES[data.sources[key]];
          return (
            <div
              key={key}
              className="flex items-center justify-between text-sm py-2 px-3 bg-slate-900/50 rounded border border-slate-700/50"
            >
              <span className="flex items-center gap-2 text-slate-300">
                <Icon aria-hidden className={`h-5 w-5 ${color}`} />
                {LABELS[key]}
              </span>
              <span className={`text-xs font-semibold ${color}`}>{text}</span>
            </div>
          );
        })}
      </div>
      <p className="text-xs text-slate-500">
        Last check: {new Date(data.generatedAt).toLocaleString()}. When a source
        does not respond, the last figures received stay on the page.
      </p>
    </Card>
  );
}
