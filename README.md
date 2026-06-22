# Workdrift

Autonomous income agent. Background agents research the internet 24/7 for
money-making opportunities they can fulfil entirely on their own, surface
each one as a card on the dashboard, and execute the full thing
(including payment collection via Stripe) once you approve it.

## Stack

- Next.js 14 (App Router) + TypeScript + Tailwind
- Prisma + SQLite for opportunities, agent runs, and earnings
- Anthropic API (`claude-sonnet-4-6`) as the agent brain
- Serper API for web research
- Gumroad API for product creation
- Reddit API for monitoring/posting
- Stripe for payment collection
- Upstash QStash for scheduling agent runs

## Phase 1 agents

- **Gumroad Product Agent** (`src/agents/gumroad-agent.ts`) — searches trends via
  Serper, asks Claude to identify digital product gaps, drafts the full product
  content, and (on approval) publishes it to Gumroad.
- **Reddit Opportunity Agent** (`src/agents/reddit-agent.ts`) — scans target
  subreddits for posts asking for content Claude can produce, drafts a reply
  with a Gumroad link, and (on approval) posts it.

## Getting started

```bash
npm install
cp .env.example .env   # fill in API keys
npm run db:push         # create the SQLite schema
npm run dev
```

Open http://localhost:3000 for the dashboard.

## Environment variables

See `.env.example`. You'll need keys for Anthropic, Serper, Gumroad,
Reddit, Stripe, and Upstash QStash to run the agents for real — without
them the dashboard still runs, but agent runs will fail when they hit the
network calls.

## Scheduling agents

Agent runs are triggered via QStash hitting `/api/cron/<agent>` with an
`x-cron-secret` header matching `CRON_SECRET`. Use `scheduleAgentRun` in
`src/lib/qstash.ts` to register a recurring cron schedule per agent, or
click "Run now" on the dashboard to trigger a one-off run via
`triggerAgentRunNow`.

## Approval flow

Every opportunity an agent finds is stored as `pending`. Nothing is
published, posted, or paid for until you click **Approve** on the
dashboard, which calls `/api/opportunities/[id]/approve` and runs the
agent-specific execution function (`executeGumroadOpportunity` /
`executeRedditOpportunity`).

## Stripe webhook

Point a Stripe webhook at `/api/stripe/webhook` listening for
`checkout.session.completed` to record earnings automatically.
