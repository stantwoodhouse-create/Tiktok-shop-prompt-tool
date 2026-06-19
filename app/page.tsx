"use client";

import { useState } from "react";
import type { GenerateResponse } from "@/lib/types";

export default function Home() {
  const [videoUrl, setVideoUrl] = useState("");
  const [videoDescription, setVideoDescription] = useState("");
  const [videoNotes, setVideoNotes] = useState("");

  const [productUrl, setProductUrl] = useState("");
  const [productName, setProductName] = useState("");
  const [sellingPoints, setSellingPoints] = useState("");

  const [fetchingVideo, setFetchingVideo] = useState(false);
  const [fetchingProduct, setFetchingProduct] = useState(false);
  const [scrapeNotice, setScrapeNotice] = useState<string | null>(null);

  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<GenerateResponse | null>(null);

  async function fetchMeta(url: string) {
    const res = await fetch("/api/scrape", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    });
    return res.json();
  }

  async function handleFetchVideo() {
    if (!videoUrl) return;
    setFetchingVideo(true);
    setScrapeNotice(null);
    try {
      const data = await fetchMeta(videoUrl);
      if (data.error) {
        setScrapeNotice(data.error);
      } else {
        setVideoDescription([data.title, data.description].filter(Boolean).join(" — "));
      }
    } finally {
      setFetchingVideo(false);
    }
  }

  async function handleFetchProduct() {
    if (!productUrl) return;
    setFetchingProduct(true);
    setScrapeNotice(null);
    try {
      const data = await fetchMeta(productUrl);
      if (data.error) {
        setScrapeNotice(data.error);
      } else {
        if (!productName) setProductName(data.title);
        if (!sellingPoints) setSellingPoints(data.description);
      }
    } finally {
      setFetchingProduct(false);
    }
  }

  async function handleGenerate() {
    setGenerating(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          video: { url: videoUrl, description: videoDescription, notes: videoNotes },
          product: { url: productUrl, name: productName, sellingPoints },
        }),
      });
      const data = await res.json();
      if (data.error) {
        setError(data.error);
      } else {
        setResult(data);
      }
    } catch {
      setError("Something went wrong while generating. Please try again.");
    } finally {
      setGenerating(false);
    }
  }

  const canGenerate = videoUrl.trim() !== "" && productUrl.trim() !== "" && !generating;

  return (
    <div className="flex flex-col flex-1 items-center bg-zinc-50 dark:bg-black">
      <main className="flex w-full max-w-4xl flex-col gap-10 py-16 px-6">
        <header className="flex flex-col gap-2">
          <h1 className="text-3xl font-semibold tracking-tight text-black dark:text-zinc-50">
            TikTok Shop Video Prompt Generator
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400">
            Paste a winning TikTok video and a TikTok Shop product URL. We&apos;ll analyze the
            video&apos;s style and generate 3 image/video prompt pairs, hooks, and captions for your
            own product video.
          </p>
        </header>

        {scrapeNotice && (
          <p className="rounded-md bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-800 dark:bg-amber-950 dark:border-amber-800 dark:text-amber-200">
            {scrapeNotice}
          </p>
        )}

        <section className="grid gap-8 sm:grid-cols-2">
          <div className="flex flex-col gap-3 rounded-lg border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
            <h2 className="font-medium text-black dark:text-zinc-50">Winning video</h2>
            <div className="flex gap-2">
              <input
                className="flex-1 rounded-md border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-black"
                placeholder="https://www.tiktok.com/@user/video/..."
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
              />
              <button
                type="button"
                onClick={handleFetchVideo}
                disabled={fetchingVideo || !videoUrl}
                className="shrink-0 rounded-md bg-black px-3 py-2 text-sm font-medium text-white disabled:opacity-50 dark:bg-zinc-50 dark:text-black"
              >
                {fetchingVideo ? "Fetching..." : "Fetch"}
              </button>
            </div>
            <label className="text-xs font-medium text-zinc-500">
              Video description / caption (auto-filled if available, edit freely)
            </label>
            <textarea
              className="min-h-20 rounded-md border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-black"
              value={videoDescription}
              onChange={(e) => setVideoDescription(e.target.value)}
            />
            <label className="text-xs font-medium text-zinc-500">
              Notes on style / hook / setting / lighting / movement (recommended — TikTok blocks most
              scrapers, so describe what you see)
            </label>
            <textarea
              className="min-h-24 rounded-md border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-black"
              placeholder="e.g. POV selfie hook in a bathroom mirror, warm morning light, quick zoom-in on product, text overlay hook 'wait don't buy X until you see this'..."
              value={videoNotes}
              onChange={(e) => setVideoNotes(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-3 rounded-lg border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
            <h2 className="font-medium text-black dark:text-zinc-50">TikTok Shop product</h2>
            <div className="flex gap-2">
              <input
                className="flex-1 rounded-md border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-black"
                placeholder="https://shop.tiktok.com/..."
                value={productUrl}
                onChange={(e) => setProductUrl(e.target.value)}
              />
              <button
                type="button"
                onClick={handleFetchProduct}
                disabled={fetchingProduct || !productUrl}
                className="shrink-0 rounded-md bg-black px-3 py-2 text-sm font-medium text-white disabled:opacity-50 dark:bg-zinc-50 dark:text-black"
              >
                {fetchingProduct ? "Fetching..." : "Fetch"}
              </button>
            </div>
            <label className="text-xs font-medium text-zinc-500">Product name</label>
            <input
              className="rounded-md border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-black"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
            />
            <label className="text-xs font-medium text-zinc-500">Key selling points</label>
            <textarea
              className="min-h-24 rounded-md border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-black"
              placeholder="e.g. waterproof, lasts 12 hours, $19.99, best for oily skin..."
              value={sellingPoints}
              onChange={(e) => setSellingPoints(e.target.value)}
            />
          </div>
        </section>

        <div>
          <button
            type="button"
            onClick={handleGenerate}
            disabled={!canGenerate}
            className="rounded-md bg-black px-6 py-3 text-sm font-semibold text-white disabled:opacity-50 dark:bg-zinc-50 dark:text-black"
          >
            {generating ? "Generating..." : "Generate 3 variations"}
          </button>
        </div>

        {error && (
          <p className="rounded-md bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800 dark:bg-red-950 dark:border-red-800 dark:text-red-200">
            {error}
          </p>
        )}

        {result && (
          <section className="flex flex-col gap-8">
            <div className="rounded-lg border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
              <h2 className="mb-3 font-medium text-black dark:text-zinc-50">Video analysis</h2>
              <dl className="grid gap-2 text-sm sm:grid-cols-2">
                {Object.entries(result.videoAnalysis).map(([key, value]) => (
                  <div key={key}>
                    <dt className="font-medium text-zinc-500 capitalize">
                      {key.replace(/([A-Z])/g, " $1")}
                    </dt>
                    <dd className="text-zinc-800 dark:text-zinc-300">{value}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 text-sm">
                <span className="font-medium text-zinc-500">Product summary: </span>
                <span className="text-zinc-800 dark:text-zinc-300">{result.productSummary}</span>
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-3">
              {result.variations.map((variation, i) => (
                <div
                  key={i}
                  className="flex flex-col gap-3 rounded-lg border border-zinc-200 bg-white p-5 text-sm dark:border-zinc-800 dark:bg-zinc-950"
                >
                  <h3 className="font-semibold text-black dark:text-zinc-50">
                    {variation.label || `Variation ${i + 1}`}
                  </h3>
                  <p className="text-xs text-zinc-500">{variation.differenceSummary}</p>

                  <div>
                    <p className="font-medium text-zinc-500">Image prompt</p>
                    <p className="text-zinc-800 dark:text-zinc-300">{variation.imagePrompt}</p>
                  </div>
                  <div>
                    <p className="font-medium text-zinc-500">Video prompt</p>
                    <p className="text-zinc-800 dark:text-zinc-300">{variation.videoPrompt}</p>
                  </div>
                  <div>
                    <p className="font-medium text-zinc-500">Hook</p>
                    <p className="text-zinc-800 dark:text-zinc-300">{variation.hook}</p>
                  </div>
                  <div>
                    <p className="font-medium text-zinc-500">Caption</p>
                    <p className="whitespace-pre-wrap text-zinc-800 dark:text-zinc-300">
                      {variation.caption}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
