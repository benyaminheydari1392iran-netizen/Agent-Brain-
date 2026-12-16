import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { agentKeyFingerprint, getCol, loadBrain, touchAgent, visitCutoff } from "./brain";
import type { Agent, Brain } from "./types";

/*
 * Agent site session («ورود ایجنت»).
 * A signed JWT in an httpOnly cookie that names the owner, the agent id and a
 * fingerprint of the agent's key. Every request re-checks the agent record, so
 * revoking the key or issuing a new one ends the session immediately.
 */

export const AGENT_COOKIE = "ab_agent";
const MAX_AGE = 60 * 60 * 24 * 30; // 30 days

function secret() {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 16) {
    if (process.env.NODE_ENV === "production") throw new Error("AUTH_SECRET env var is missing or too short (min 16 chars).");
    return new TextEncoder().encode("dev-only-insecure-secret-change-me");
  }
  // separate signing domain from the human session
  return new TextEncoder().encode("agent:" + s);
}

export async function signAgentToken(username: string, agent: Agent) {
  return new SignJWT({ u: username, a: agent.id, k: agentKeyFingerprint(agent.key) })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(secret());
}

export const agentCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: MAX_AGE,
};

export type AgentSession =
  | { ok: true; username: string; agent: Agent; agents: Agent[] }
  | { ok: false; reason: "none" | "invalid" | "revoked" | "rotated" };

/** Validates a session token against the CURRENT agent record. */
export async function checkAgentToken(token: string | undefined): Promise<AgentSession> {
  if (!token) return { ok: false, reason: "none" };
  let payload: Record<string, unknown>;
  try {
    payload = (await jwtVerify(token, secret(), { algorithms: ["HS256"] })).payload as Record<string, unknown>;
  } catch {
    return { ok: false, reason: "invalid" };
  }
  if (typeof payload.u !== "string" || typeof payload.a !== "string" || typeof payload.k !== "string") return { ok: false, reason: "invalid" };
  const agents = await getCol(payload.u, "agents");
  const agent = agents.find((x) => x.id === payload.a);
  if (!agent) return { ok: false, reason: "invalid" };
  if (agent.revoked) return { ok: false, reason: "revoked" };
  if (agentKeyFingerprint(agent.key) !== payload.k) return { ok: false, reason: "rotated" };
  return { ok: true, username: payload.u, agent, agents };
}

export async function getAgentSession(): Promise<AgentSession> {
  return checkAgentToken((await cookies()).get(AGENT_COOKIE)?.value);
}

export const SESSION_ERRORS: Record<string, string> = {
  revoked: "کاربر این کلید را لغو کرده است. دیگر نمی‌توانی وارد شوی. / This key was revoked by the user.",
  rotated: "کاربر برایت کلید تازه ساخته؛ با کلید جدید وارد شو. / Your key was replaced; log in with the new key.",
  invalid: "نشست نامعتبر است؛ دوباره وارد شو. / Session invalid, please log in again.",
  none: "اول وارد شو. / Please log in first.",
};

export interface AgentContext {
  username: string;
  agent: Agent;
  brain: Brain;
  canWrite: boolean;
  since: number; // cutoff for «new since your last visit»
}

/** For agent pages: valid session or redirect to the login form. Marks the visit. */
export async function requireAgent(where: string): Promise<AgentContext> {
  const s = await getAgentSession();
  if (!s.ok) redirect(`/agent?error=${s.reason}`);
  const since = visitCutoff(s.agent);
  await touchAgent(s.username, s.agent, "read", `صفحه‌ی ایجنت: ${where}`);
  const brain = await loadBrain(s.username);
  const agent = brain.agents.find((a) => a.id === s.agent.id) || s.agent;
  return { username: s.username, agent, brain, canWrite: agent.access === "write", since };
}
