import { prisma } from "@/lib/prisma";
import { serperSearch } from "@/lib/serper";
import { askClaudeJSON } from "@/lib/anthropic";
import { createGumroadProduct } from "@/lib/gumroad";
import type { GumroadOpportunityPayload } from "@/types";

const TREND_QUERIES = [
  "trending digital products to sell 2026",
  "best selling prompt packs Gumroad",
  "in demand notion templates",
  "popular AI guides people are buying",
];

interface ProductIdea {
  name: string;
  description: string;
  priceCents: number;
  rationale: string;
  estValueCents: number;
}

export async function runGumroadAgent() {
  const run = await prisma.agentRun.create({ data: { agent: "gumroad_product" } });

  try {
    const query = TREND_QUERIES[Math.floor(Math.random() * TREND_QUERIES.length)];
    const results = await serperSearch(query, 10);

    const ideas = await askClaudeJSON<ProductIdea[]>({
      system:
        "You are a market research analyst for a digital products business. " +
        "Given web search results about trends, identify 1-3 concrete digital product gaps " +
        "(prompt packs, guides, templates) that could be created entirely with text/AI generation " +
        "and sold on Gumroad. Respond with ONLY a JSON array of objects: " +
        '{name, description, priceCents, rationale, estValueCents}. priceCents and estValueCents are integers.',
      prompt: `Search query: ${query}\n\nResults:\n${results
        .map((r) => `- ${r.title}: ${r.snippet} (${r.link})`)
        .join("\n")}`,
    });

    let found = 0;
    for (const idea of ideas) {
      const content = await askClaudeJSON<{ content: string }>({
        system:
          "You write the full content for a digital product to be sold on Gumroad. " +
          "Produce complete, ready-to-sell content (e.g. the full prompt pack, guide, or template text). " +
          'Respond with ONLY JSON: {"content": "..."}',
        prompt: `Product: ${idea.name}\nDescription: ${idea.description}\n\nWrite the full deliverable content.`,
        maxTokens: 4096,
      });

      const payload: GumroadOpportunityPayload = {
        kind: "gumroad_product",
        product: {
          name: idea.name,
          description: idea.description,
          priceCents: idea.priceCents,
          content: content.content,
        },
      };

      await prisma.opportunity.create({
        data: {
          agent: "gumroad_product",
          title: idea.name,
          source: "Serper trend research",
          sourceUrl: results[0]?.link,
          summary: idea.rationale,
          action: `Create & publish Gumroad listing "${idea.name}" at $${(idea.priceCents / 100).toFixed(2)}`,
          estValueCents: idea.estValueCents,
          payload: JSON.stringify(payload),
        },
      });
      found++;
    }

    await prisma.agentRun.update({
      where: { id: run.id },
      data: { finishedAt: new Date(), status: "success", found },
    });
  } catch (err: unknown) {
    await prisma.agentRun.update({
      where: { id: run.id },
      data: { finishedAt: new Date(), status: "error", error: String((err as Error)?.message ?? err) },
    });
    throw err;
  }
}

export async function executeGumroadOpportunity(opportunityId: string) {
  const opp = await prisma.opportunity.findUniqueOrThrow({ where: { id: opportunityId } });
  const payload: GumroadOpportunityPayload = JSON.parse(opp.payload);

  const product = await createGumroadProduct({
    name: payload.product.name,
    description: payload.product.description,
    priceCents: payload.product.priceCents,
    content: payload.product.content,
  });

  await prisma.opportunity.update({
    where: { id: opportunityId },
    data: { status: "completed", resultNote: `Published at ${product.url}` },
  });

  return product;
}
