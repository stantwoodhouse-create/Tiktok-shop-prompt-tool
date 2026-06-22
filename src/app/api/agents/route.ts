import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { AGENTS } from "@/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const statuses = await Promise.all(
    AGENTS.map(async (agent) => {
      const lastRun = await prisma.agentRun.findFirst({
        where: { agent: agent.name },
        orderBy: { startedAt: "desc" },
      });
      return { ...agent, lastRun };
    })
  );
  return NextResponse.json({ agents: statuses });
}
