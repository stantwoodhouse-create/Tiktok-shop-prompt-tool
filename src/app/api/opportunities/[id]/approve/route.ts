import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { executeGumroadOpportunity } from "@/agents/gumroad-agent";
import { executeRedditOpportunity } from "@/agents/reddit-agent";

export async function POST(_req: Request, { params }: { params: { id: string } }) {
  const opp = await prisma.opportunity.findUnique({ where: { id: params.id } });
  if (!opp) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (opp.status !== "pending") {
    return NextResponse.json({ error: "Opportunity already processed" }, { status: 400 });
  }

  await prisma.opportunity.update({ where: { id: params.id }, data: { status: "executing" } });

  try {
    if (opp.agent === "gumroad_product") {
      await executeGumroadOpportunity(opp.id);
    } else if (opp.agent === "reddit_opportunity") {
      await executeRedditOpportunity(opp.id);
    }
  } catch (err: unknown) {
    await prisma.opportunity.update({
      where: { id: params.id },
      data: { status: "failed", resultNote: String((err as Error)?.message ?? err) },
    });
    return NextResponse.json({ error: String((err as Error)?.message ?? err) }, { status: 500 });
  }

  const updated = await prisma.opportunity.findUnique({ where: { id: params.id } });
  return NextResponse.json({ opportunity: updated });
}
