import Anthropic from "@anthropic-ai/sdk";

let _client: Anthropic | null = null;

function getClient(): Anthropic {
  if (!_client) {
    _client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY || "placeholder" });
  }
  return _client;
}

export const CLAUDE_MODEL = "claude-sonnet-4-6";

export async function askClaude(opts: {
  system?: string;
  prompt: string;
  maxTokens?: number;
}): Promise<string> {
  const response = await getClient().messages.create({
    model: CLAUDE_MODEL,
    max_tokens: opts.maxTokens ?? 2048,
    system: opts.system,
    messages: [{ role: "user", content: opts.prompt }],
  });

  const block = response.content.find((b) => b.type === "text");
  return block && block.type === "text" ? block.text : "";
}

export async function askClaudeJSON<T>(opts: {
  system?: string;
  prompt: string;
  maxTokens?: number;
}): Promise<T> {
  const text = await askClaude(opts);
  const match = text.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
  if (!match) throw new Error(`Claude did not return JSON: ${text.slice(0, 200)}`);
  return JSON.parse(match[0]) as T;
}
