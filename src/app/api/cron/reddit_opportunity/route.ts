import { NextResponse } from "next/server";
import { verifyCronSecret } from "@/lib/verify-cron";
import { runRedditAgent } from "@/agents/reddit-agent";

export async function POST(req: Request) {
  const unauthorized = verifyCronSecret(req);
  if (unauthorized) return unauthorized;

  await runRedditAgent();
  return NextResponse.json({ ok: true });
}
