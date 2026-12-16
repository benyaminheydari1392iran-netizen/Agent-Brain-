import { NextRequest } from "next/server";
import { loadBrain, resolveAgent, touchAgent } from "@/lib/brain";
import { buildPrompt } from "@/lib/agentText";
import { CORS_PREFLIGHT, originOf, readParams, text } from "@/lib/http";

export const dynamic = "force-dynamic";

async function handle(req: NextRequest) {
  const p = await readParams(req);
  const auth = await resolveAgent(p.name ?? null, p.key ?? null);
  if (!auth.ok) return text(`خطا ❌ ${auth.error}`, auth.status);
  await touchAgent(auth.username, auth.agent, "read", "خواندن پرامپت راهنما");
  const brain = await loadBrain(auth.username);
  const agent = brain.agents.find((a) => a.id === auth.agent.id) || auth.agent;
  return text(buildPrompt(brain, agent, originOf(req)));
}

export const GET = handle;
export const POST = handle;
export const OPTIONS = CORS_PREFLIGHT;
