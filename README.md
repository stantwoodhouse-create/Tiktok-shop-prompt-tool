# TikTok Shop Video Prompt Generator

Paste a winning TikTok video URL and a TikTok Shop product URL. The app tries to auto-fetch
basic metadata for each (title/description via Open Graph tags), but TikTok aggressively blocks
scrapers, so you can — and usually will need to — fill in or edit the video's style notes and the
product's selling points by hand.

Once submitted, it calls the Claude API to:

1. Analyze the winning video's style, setting, lighting, movement, hook, and caption structure.
2. Summarize the product's name and key selling points.
3. Generate 3 slight variations of the same video concept (differing only in background, lighting,
   or time of day), each with a paired **image prompt** (first frame) and **video prompt**
   (continues naturally from that frame), plus a **hook** and a **caption with hashtags**.

## Setup

```bash
npm install
cp .env.local.example .env.local
# add your ANTHROPIC_API_KEY to .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Notes on scraping

- `/api/scrape` fetches a URL and extracts Open Graph / Twitter meta tags. This works for many
  pages but TikTok video pages and some TikTok Shop product pages render content client-side or
  block non-browser requests, so the endpoint fails gracefully and the UI prompts you to fill in
  details manually instead.
- `/api/generate` sends the collected video/product details to Claude (`claude-sonnet-4-6`) and
  expects a structured JSON response with the analysis and 3 variations.
