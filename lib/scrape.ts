import * as cheerio from "cheerio";
import type { ScrapedMeta } from "./types";

const BROWSER_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";

function metaContent($: cheerio.CheerioAPI, names: string[]): string {
  for (const name of names) {
    const byProperty = $(`meta[property="${name}"]`).attr("content");
    if (byProperty) return byProperty;
    const byName = $(`meta[name="${name}"]`).attr("content");
    if (byName) return byName;
  }
  return "";
}

export async function scrapeUrl(url: string): Promise<ScrapedMeta> {
  const res = await fetch(url, {
    headers: { "User-Agent": BROWSER_UA, "Accept-Language": "en-US,en;q=0.9" },
    redirect: "follow",
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch URL (status ${res.status})`);
  }

  const html = await res.text();
  const $ = cheerio.load(html);

  const title = metaContent($, ["og:title", "twitter:title"]) || $("title").text();
  const description = metaContent($, ["og:description", "twitter:description", "description"]);
  const image = metaContent($, ["og:image", "twitter:image"]);

  return { title: title.trim(), description: description.trim(), image, raw: "" };
}
