const GUMROAD_API = "https://api.gumroad.com/v2";

export interface GumroadProductSpec {
  name: string;
  description: string;
  priceCents: number;
  /** Plain text or markdown content delivered as the product file. */
  content: string;
}

export interface GumroadProduct {
  id: string;
  url: string;
  shortUrl: string;
}

async function gumroadRequest(path: string, body: Record<string, string>) {
  const params = new URLSearchParams({
    access_token: process.env.GUMROAD_ACCESS_TOKEN ?? "",
    ...body,
  });

  const res = await fetch(`${GUMROAD_API}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: params,
  });

  const data = await res.json();
  if (!res.ok || data.success === false) {
    throw new Error(`Gumroad request failed: ${JSON.stringify(data)}`);
  }
  return data;
}

export async function createGumroadProduct(spec: GumroadProductSpec): Promise<GumroadProduct> {
  const data = await gumroadRequest("/products", {
    name: spec.name,
    description: spec.description,
    price: String(spec.priceCents),
    customizable_price: "false",
    published: "true",
  });

  const product = data.product;
  return {
    id: product.id,
    url: product.short_url,
    shortUrl: product.short_url,
  };
}
