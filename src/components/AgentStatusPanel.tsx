"use client";

import { useState } from "react";
import { formatRelativeTime } from "@/lib/format";

export interface AgentStatus {
  name: string;
  label: string;
  description: string;
  lastRun: {
    status: string;
    startedAt: string;
    finishedAt: string | null;
    found: number;
    error: string | null;
  } | null;
}

const STATUS_DOT: Record<string, string> = {
  running: "bg-blue-400 animate-pulse",
  success: "bg-emerald-400",
  error: "bg-red-400",
};

export function AgentStatusPanel({ agents }: { agents: AgentStatus[] }) {
  const [running, setRunning] = useState<string | null>(null);

  async function runNow(name: string) {
    setRunning(name);
    try {
      await fetch(`/api/agents/run/${name}`, { method: "POST" });
    } finally {
      setTimeout(() => setRunning(null), 1500);
    }
  }

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
      <h2 className="text-sm font-semibold text-zinc-200 mb-3">Agent Status</h2>
      <div className="space-y-3">
        {agents.map((agent) => {
          const dot = agent.lastRun ? STATUS_DOT[agent.lastRun.status] ?? "bg-zinc-500" : "bg-zinc-600";
          return (
            <div key={agent.name} className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <span className={`h-2 w-2 rounded-full shrink-0 ${dot}`} />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-zinc-200 truncate">{agent.label}</p>
                  <p className="text-xs text-zinc-500">
                    last run {formatRelativeTime(agent.lastRun?.startedAt)}
                    {agent.lastRun && agent.lastRun.status === "success" ? ` · found ${agent.lastRun.found}` : ""}
                  </p>
                </div>
              </div>
              <button
                onClick={() => runNow(agent.name)}
                disabled={running === agent.name}
                className="shrink-0 rounded-lg border border-zinc-700 px-2.5 py-1 text-xs font-medium text-zinc-300 hover:bg-zinc-800 disabled:opacity-50"
              >
                {running === agent.name ? "Queued..." : "Run now"}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
