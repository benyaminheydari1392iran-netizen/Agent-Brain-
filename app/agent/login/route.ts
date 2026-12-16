import { NextRequest } from "next/server";
import { resolveAgent, touchAgent } from "@/lib/brain";
import { AGENT_COOKIE, agentCookieOptions, signAgentToken } from "@/lib/agentSession";
import { backTo, formParams } from "@/lib/agentRoute";

export const dynamic = "force-dynamic";

async function login(req: NextRequest, p: Record<string, string>) {
  const name = (p.name || "").trim();
  const key = (p.key || "").trim();
  const auth = await resolveAgent(name || null, key || null);
  if (!auth.ok) return backTo(req, "/agent", { error: "login", msg: auth.error, name });
  await touchAgent(auth.username, auth.agent, "read", "ورود به سایت ایجنت");
  const res = backTo(req, "/agent");
  res.cookies.set(AGENT_COOKIE, await signAgentToken(auth.username, auth.agent), agentCookieOptions);
  return res;
}

export async function POST(req: NextRequest) {
  return login(req, await formParams(req));
}

/** GET /agent/login?name=&key= — used by the old /agent?name=&key= links. */
export async function GET(req: NextRequest) {
  const p: Record<string, string> = {};
  req.nextUrl.searchParams.forEach((v, k) => (p[k] = v));
  return login(req, p);
}
