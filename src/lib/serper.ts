export interface SerperResult {
  title: string;
  link: string;
  snippet: string;
}

export async function serperSearch(query: string, num = 10): Promise<SerperResult[]> {
  const res = await fetch("https://google.serper.dev/search", {
    method: "POST",
    headers: {
      "X-API-KEY": process.env.SERPER_API_KEY ?? "",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ q: query, num }),
  });

  if (!res.ok) {
    throw new Error(`Serper search failed: ${res.status} ${await res.text()}`);
  }

  const data: { organic?: { title: string; link: string; snippet?: string }[] } = await res.json();
  return (data.organic ?? []).map((r) => ({
    title: r.title,
    link: r.link,
    snippet: r.snippet ?? "",
  }));
}
