import { prisma } from "@/lib/prisma";
import { fetchSubredditNewPosts, postRedditComment } from "@/lib/reddit";
import { askClaudeJSON } from "@/lib/anthropic";
import type { RedditOpportunityPayload } from "@/types";

const SUBREDDITS = ["smallbusiness", "Entrepreneur", "copywriting", "marketing", "freelance"];

interface PostAssessment {
  postId: string;
  isOpportunity: boolean;
  reasoning: string;
  draftReply?: string;
  productIdea?: { name: string; description: string; priceCents: number; content: string };
  estValueCents?: number;
}

export async function runRedditAgent() {
  const run = await prisma.agentRun.create({ data: { agent: "reddit_opportunity" } });

  try {
    let found = 0;
    for (const subreddit of SUBREDDITS) {
      const posts = await fetchSubredditNewPosts(subreddit, 15);
      if (posts.length === 0) continue;

      const assessments = await askClaudeJSON<PostAssessment[]>({
        system:
          "You assess Reddit posts to find people who need written/creative content " +
          "(copywriting, guides, templates, content) that Claude could fully produce, with no " +
          "human fulfilment needed. For genuine opportunities, draft a short, helpful, non-spammy " +
          "reply that offers value and naturally mentions a linked resource. Respond with ONLY a " +
          'JSON array: {postId, isOpportunity, reasoning, draftReply, productIdea: {name, description, ' +
          'priceCents, content}, estValueCents}. Only include productIdea/draftReply when isOpportunity is true.',
        prompt: posts
          .map((p) => `postId: ${p.id}\ntitle: ${p.title}\nbody: ${p.body.slice(0, 500)}`)
          .join("\n---\n"),
      });

      for (const a of assessments) {
        if (!a.isOpportunity || !a.draftReply || !a.productIdea) continue;
        const post = posts.find((p) => p.id === a.postId);
        if (!post) continue;

        const payload: RedditOpportunityPayload = {
          kind: "reddit_opportunity",
          postId: post.id,
          postUrl: post.permalink,
          subreddit: post.subreddit,
          draftReply: a.draftReply,
          gumroadProduct: a.productIdea,
        };

        await prisma.opportunity.create({
          data: {
            agent: "reddit_opportunity",
            title: post.title,
            source: `r/${post.subreddit}`,
            sourceUrl: post.permalink,
            summary: a.reasoning,
            action: "Post drafted reply with Gumroad link",
            estValueCents: a.estValueCents ?? a.productIdea.priceCents,
            payload: JSON.stringify(payload),
          },
        });
        found++;
      }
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

export async function executeRedditOpportunity(opportunityId: string) {
  const opp = await prisma.opportunity.findUniqueOrThrow({ where: { id: opportunityId } });
  const payload: RedditOpportunityPayload = JSON.parse(opp.payload);

  await postRedditComment(`t3_${payload.postId}`, payload.draftReply);

  await prisma.opportunity.update({
    where: { id: opportunityId },
    data: { status: "completed", resultNote: `Replied on ${payload.postUrl}` },
  });
}
