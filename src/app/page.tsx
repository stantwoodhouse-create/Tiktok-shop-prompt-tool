"use client";

import { useEffect, useState, useCallback } from "react";
import { OpportunityCard, type Opportunity } from "@/components/OpportunityCard";
import { AgentStatusPanel, type AgentStatus } from "@/components/AgentStatusPanel";
import { EarningsTracker, type Earning } from "@/components/EarningsTracker";

export default function Dashboard() {
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [agents, setAgents] = useState<AgentStatus[]>([]);
  const [earnings, setEarnings] = useState<Earning[]>([]);
  const [totalCents, setTotalCents] = useState(0);
  const [filter, setFilter] = useState<"pending" | "all">("pending");

  const refresh = useCallback(async () => {
    const [oppsRes, agentsRes, earningsRes] = await Promise.all([
      fetch("/api/opportunities"),
      fetch("/api/agents"),
      fetch("/api/earnings"),
    ]);
    const opps = await oppsRes.json();
    const agentsData = await agentsRes.json();
    const earningsData = await earningsRes.json();
    setOpportunities(opps.opportunities ?? []);
    setAgents(agentsData.agents ?? []);
    setEarnings(earningsData.earnings ?? []);
    setTotalCents(earningsData.totalCents ?? 0);
  }, []);

  useEffect(() => {
    refresh();
    const interval = setInterval(refresh, 15_000);
    return () => clearInterval(interval);
  }, [refresh]);

  const visible = filter === "pending" ? opportunities.filter((o) => o.status === "pending") : opportunities;

  return (
    <main className="min-h-screen p-6 md:p-10 max-w-7xl mx-auto">
      <header className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-zinc-50">Workdrift</h1>
          <p className="text-sm text-zinc-500">Autonomous agents finding money-making opportunities, 24/7.</p>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-6">
        <section>
          <div className="flex items-center gap-2 mb-4">
            <button
              onClick={() => setFilter("pending")}
              className={`rounded-full px-3 py-1 text-sm font-medium ${
                filter === "pending" ? "bg-violet-600 text-white" : "bg-zinc-800 text-zinc-400"
              }`}
            >
              Pending
            </button>
            <button
              onClick={() => setFilter("all")}
              className={`rounded-full px-3 py-1 text-sm font-medium ${
                filter === "all" ? "bg-violet-600 text-white" : "bg-zinc-800 text-zinc-400"
              }`}
            >
              All
            </button>
          </div>

          {visible.length === 0 ? (
            <div className="rounded-xl border border-dashed border-zinc-800 p-10 text-center text-zinc-500">
              No opportunities yet. Run an agent to find some.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {visible.map((opp) => (
                <OpportunityCard
                  key={opp.id}
                  opportunity={opp}
                  onUpdated={(updated) =>
                    setOpportunities((prev) => prev.map((o) => (o.id === updated.id ? updated : o)))
                  }
                />
              ))}
            </div>
          )}
        </section>

        <aside className="space-y-6">
          <AgentStatusPanel agents={agents} />
          <EarningsTracker earnings={earnings} totalCents={totalCents} />
        </aside>
      </div>
    </main>
  );
}
