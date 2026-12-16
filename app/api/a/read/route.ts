import { NextRequest } from "next/server";
import { loadBrain, resolveAgent, touchAgent } from "@/lib/brain";
import { buildBrainText } from "@/lib/agentText";
import { CORS_PREFLIGHT, json, originOf, readParams, text } from "@/lib/http";

export const dynamic = "force-dynamic";

async function handle(req: NextRequest) {
  const p = await readParams(req);
  const auth = await resolveAgent(p.name ?? null, p.key ?? null);
  if (!auth.ok) return p.format === "json" ? json({ error: auth.error }, auth.status) : text(`خطا ❌ ${auth.error}`, auth.status);
  await touchAgent(auth.username, auth.agent, "read", p.format === "json" ? "خواندن مغز (JSON)" : "خواندن مغز (متنی)");
  const brain = await loadBrain(auth.username);
  const agent = brain.agents.find((a) => a.id === auth.agent.id) || auth.agent;
  if (p.format === "json") {
    // never leak other agents' keys
    const safe = { ...brain, agents: brain.agents.map(({ key: _k, ...rest }) => rest), you: { id: agent.id, name: agent.name, access: agent.access, role: agent.role } };
    return json(safe);
  }
  return text(buildBrainText(brain, agent, originOf(req)));
}

export const GET = handle;
export const POST = handle;
export const OPTIONS = CORS_PREFLIGHT;
