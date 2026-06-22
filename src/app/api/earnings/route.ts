import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const earnings = await prisma.earning.findMany({ orderBy: { createdAt: "desc" }, take: 50 });
  const total = earnings.reduce((sum, e) => sum + e.amountCents, 0);
  return NextResponse.json({ earnings, totalCents: total });
}
