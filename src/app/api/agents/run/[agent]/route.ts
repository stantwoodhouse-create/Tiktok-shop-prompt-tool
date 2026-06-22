import { NextResponse } from "next/server";
import { triggerAgentRunNow } from "@/lib/qstash";
import type { AgentName } from "@/types";

const VALID: AgentName[] = ["gumroad_product", "reddit_opportunity"];

export async function POST(_req: Request, { params }: { params: { agent: string } }) {
  if (!VALID.includes(params.agent as AgentName)) {
    return NextResponse.json({ error: "Unknown agent" }, { status: 400 });
  }
  await triggerAgentRunNow(params.agent);
  return NextResponse.json({ ok: true });
}
