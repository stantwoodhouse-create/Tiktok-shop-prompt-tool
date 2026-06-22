import { formatCents, formatRelativeTime } from "@/lib/format";

export interface Earning {
  id: string;
  source: string;
  amountCents: number;
  createdAt: string;
}

export function EarningsTracker({ earnings, totalCents }: { earnings: Earning[]; totalCents: number }) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
      <h2 className="text-sm font-semibold text-zinc-200 mb-1">Earnings</h2>
      <p className="text-3xl font-bold text-emerald-400 mb-3">{formatCents(totalCents)}</p>
      <div className="space-y-2 max-h-48 overflow-y-auto">
        {earnings.length === 0 && <p className="text-xs text-zinc-500">No earnings yet.</p>}
        {earnings.map((e) => (
          <div key={e.id} className="flex items-center justify-between text-xs">
            <span className="text-zinc-400">{e.source}</span>
            <span className="text-zinc-300">{formatCents(e.amountCents)}</span>
            <span className="text-zinc-500">{formatRelativeTime(e.createdAt)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
