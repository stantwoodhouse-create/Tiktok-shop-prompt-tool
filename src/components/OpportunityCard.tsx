"use client";

import { useState } from "react";
import { formatCents, formatRelativeTime } from "@/lib/format";

export interface Opportunity {
  id: string;
  agent: string;
  title: string;
  source: string;
  sourceUrl: string | null;
  summary: string;
  action: string;
  estValueCents: number;
  status: string;
  resultNote: string | null;
  createdAt: string;
}

const AGENT_LABELS: Record<string, string> = {
  gumroad_product: "Gumroad Product Agent",
  reddit_opportunity: "Reddit Opportunity Agent",
};

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-500/10 text-amber-400 border-amber-500/30",
  executing: "bg-blue-500/10 text-blue-400 border-blue-500/30",
  completed: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
  rejected: "bg-zinc-500/10 text-zinc-400 border-zinc-500/30",
  failed: "bg-red-500/10 text-red-400 border-red-500/30",
};

export function OpportunityCard({
  opportunity,
  onUpdated,
}: {
  opportunity: Opportunity;
  onUpdated: (opp: Opportunity) => void;
}) {
  const [loading, setLoading] = useState<"approve" | "reject" | null>(null);

  async function act(action: "approve" | "reject") {
    setLoading(action);
    try {
      const res = await fetch(`/api/opportunities/${opportunity.id}/${action}`, { method: "POST" });
      const data = await res.json();
      if (data.opportunity) onUpdated(data.opportunity);
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 flex flex-col gap-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-medium text-violet-400">{AGENT_LABELS[opportunity.agent] ?? opportunity.agent}</p>
          <h3 className="text-base font-semibold text-zinc-100 mt-0.5">{opportunity.title}</h3>
        </div>
        <span
          className={`shrink-0 rounded-full border px-2 py-0.5 text-xs font-medium capitalize ${
            STATUS_STYLES[opportunity.status] ?? "bg-zinc-500/10 text-zinc-400 border-zinc-500/30"
          }`}
        >
          {opportunity.status}
        </span>
      </div>

      <p className="text-sm text-zinc-400">{opportunity.summary}</p>

      <div className="text-sm text-zinc-300">
        <span className="text-zinc-500">Action: </span>
        {opportunity.action}
      </div>

      <div className="flex items-center justify-between text-xs text-zinc-500">
        <span>
          {opportunity.source}
          {opportunity.sourceUrl && (
            <>
              {" · "}
              <a href={opportunity.sourceUrl} target="_blank" rel="noreferrer" className="underline hover:text-zinc-300">
                source
              </a>
            </>
          )}
        </span>
        <span>{formatRelativeTime(opportunity.createdAt)}</span>
      </div>

      <div className="flex items-center justify-between pt-1">
        <span className="text-lg font-semibold text-emerald-400">{formatCents(opportunity.estValueCents)}</span>

        {opportunity.status === "pending" ? (
          <div className="flex gap-2">
            <button
              onClick={() => act("reject")}
              disabled={loading !== null}
              className="rounded-lg border border-zinc-700 px-3 py-1.5 text-sm font-medium text-zinc-300 hover:bg-zinc-800 disabled:opacity-50"
            >
              {loading === "reject" ? "..." : "Reject"}
            </button>
            <button
              onClick={() => act("approve")}
              disabled={loading !== null}
              className="rounded-lg bg-violet-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-violet-500 disabled:opacity-50"
            >
              {loading === "approve" ? "..." : "Approve"}
            </button>
          </div>
        ) : opportunity.resultNote ? (
          <span className="text-xs text-zinc-500 max-w-[14rem] truncate">{opportunity.resultNote}</span>
        ) : null}
      </div>
    </div>
  );
}
