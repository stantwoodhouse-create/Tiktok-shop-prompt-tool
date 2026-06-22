import { NextResponse } from "next/server";
import { verifyCronSecret } from "@/lib/verify-cron";
import { runGumroadAgent } from "@/agents/gumroad-agent";

export async function POST(req: Request) {
  const unauthorized = verifyCronSecret(req);
  if (unauthorized) return unauthorized;

  await runGumroadAgent();
  return NextResponse.json({ ok: true });
}
