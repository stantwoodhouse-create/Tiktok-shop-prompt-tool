import { Client } from "@upstash/qstash";

let _qstash: Client | null = null;

function getQstash(): Client {
  if (!_qstash) {
    _qstash = new Client({ token: process.env.QSTASH_TOKEN || "placeholder" });
  }
  return _qstash;
}

export async function scheduleAgentRun(agentPath: string, cron: string) {
  const appUrl = process.env.APP_URL ?? "http://localhost:3000";
  return getQstash().schedules.create({
    destination: `${appUrl}/api/cron/${agentPath}`,
    cron,
    headers: { "x-cron-secret": process.env.CRON_SECRET ?? "" },
  });
}

export async function triggerAgentRunNow(agentPath: string) {
  const appUrl = process.env.APP_URL ?? "http://localhost:3000";
  return getQstash().publishJSON({
    url: `${appUrl}/api/cron/${agentPath}`,
    headers: { "x-cron-secret": process.env.CRON_SECRET ?? "" },
    body: {},
  });
}
