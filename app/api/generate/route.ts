import { getAnthropicClient, ANTHROPIC_MODEL } from "@/lib/anthropic";
import { buildUserPrompt, SYSTEM_PROMPT } from "@/lib/prompt";
import type { GenerateResponse, ProductInput, VideoInput } from "@/lib/types";

function extractJson(text: string): string {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced) return fenced[1].trim();
  return text.trim();
}

export async function POST(request: Request) {
  const body = await request.json();
  const video: VideoInput = body.video;
  const product: ProductInput = body.product;

  if (!video?.url || !product?.url) {
    return Response.json(
      { error: "Both a video URL and a product URL are required." },
      { status: 400 },
    );
  }

  try {
    const client = getAnthropicClient();
    const message = await client.messages.create({
      model: ANTHROPIC_MODEL,
      max_tokens: 4096,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: buildUserPrompt(video, product) }],
    });

    const textBlock = message.content.find((block) => block.type === "text");
    if (!textBlock || textBlock.type !== "text") {
      throw new Error("No text returned from model.");
    }

    const parsed: GenerateResponse = JSON.parse(extractJson(textBlock.text));
    return Response.json(parsed);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Generation failed.";
    return Response.json({ error: message }, { status: 500 });
  }
}
