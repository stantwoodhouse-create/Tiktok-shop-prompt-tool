export type AgentName = "gumroad_product" | "reddit_opportunity";

export const AGENTS: { name: AgentName; label: string; description: string }[] = [
  {
    name: "gumroad_product",
    label: "Gumroad Product Agent",
    description: "Researches trends and publishes digital products on Gumroad.",
  },
  {
    name: "reddit_opportunity",
    label: "Reddit Opportunity Agent",
    description: "Finds Reddit posts asking for content Claude can produce, drafts replies.",
  },
];

export interface GumroadOpportunityPayload {
  kind: "gumroad_product";
  product: {
    name: string;
    description: string;
    priceCents: number;
    content: string;
  };
}

export interface RedditOpportunityPayload {
  kind: "reddit_opportunity";
  postId: string;
  postUrl: string;
  subreddit: string;
  draftReply: string;
  gumroadProduct?: {
    name: string;
    description: string;
    priceCents: number;
    content: string;
  };
}

export type OpportunityPayload = GumroadOpportunityPayload | RedditOpportunityPayload;
