import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(_req: Request, { params }: { params: { id: string } }) {
  const opp = await prisma.opportunity.findUnique({ where: { id: params.id } });
  if (!opp) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (opp.status !== "pending") {
    return NextResponse.json({ error: "Opportunity already processed" }, { status: 400 });
  }

  const updated = await prisma.opportunity.update({
    where: { id: params.id },
    data: { status: "rejected" },
  });
  return NextResponse.json({ opportunity: updated });
}
