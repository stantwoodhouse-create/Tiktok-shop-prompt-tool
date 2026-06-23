# Web Design Outreach Tool

A local Flask app for running a web-design outreach pipeline: import leads found
manually in Facebook groups, check which ones lack a website, generate a
professional one-page site for them, deploy a live preview to Vercel, track
them through a simple CRM, and create Stripe payment links for the deposit and
final payment.

## Setup

```bash
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # then fill in the keys you have
python run.py
```

Open http://localhost:5000.

## API keys (all optional but unlock features)

- `GOOGLE_API_KEY` + `GOOGLE_CSE_ID` — Google Custom Search API, used to check
  whether a business already has a website. Without it the app falls back to
  scraping a Google results page, which is unreliable and may get
  rate-limited — the Custom Search API is strongly recommended.
- `UNSPLASH_ACCESS_KEY` — pulls trade-relevant photos into generated sites.
  Without it, generic `source.unsplash.com` placeholder images are used.
- `VERCEL_TOKEN` (+ optional `VERCEL_TEAM_ID`) — deploys generated sites to
  Vercel and returns a live preview URL.
- `STRIPE_SECRET_KEY` — creates two £200 Stripe Payment Links per lead
  (deposit and completion).

## Workflow

1. **Import Leads** — paste businesses you found manually in Facebook groups,
   one per line: `Name | trade | location | facebook_link` (only name is
   required).
2. **Dashboard** — click "Check" next to a lead (or "re-check all") to query
   Google and flag whether the business already has a website. Leads
   confirmed to have none surface at the top, capped at 20/day.
3. **Generate Site** — pick a lead (or type details directly), generate a
   full HTML/CSS site (hero, services, about, testimonials, contact form)
   with trade-relevant Unsplash photos, and deploy it to Vercel for an
   instant preview link.
4. **CRM** — track each lead through `new → messaged → demo_sent →
   deposit_paid → completed → final_paid` from the dashboard table.
5. **Stripe** — click "Create Stripe links" on a lead to generate £200
   deposit and £200 completion Payment Links to send to the client.

## Notes / limitations

- This app does **not** scrape Facebook automatically — Facebook's terms of
  service prohibit scraping, and automated browser sessions risk account
  bans. Leads are added by manually pasting in what you find.
- The Google website-check is best-effort without the Custom Search API key;
  expect occasional false positives/negatives and verify manually for
  high-value leads.
- Generated sites are static HTML/CSS saved under `generated_sites/<slug>/`
  before being deployed.
