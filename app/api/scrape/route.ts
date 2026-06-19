import { scrapeUrl } from "@/lib/scrape";

export async function POST(request: Request) {
  const { url } = await request.json();

  if (!url || typeof url !== "string") {
    return Response.json({ error: "A URL is required." }, { status: 400 });
  }

  try {
    const meta = await scrapeUrl(url);
    return Response.json(meta);
  } catch {
    return Response.json(
      {
        error:
          "Couldn't auto-fetch this page (TikTok often blocks scrapers). Please fill in the details manually below.",
      },
      { status: 200 },
    );
  }
}
