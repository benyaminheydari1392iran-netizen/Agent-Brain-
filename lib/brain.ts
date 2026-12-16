import "server-only";
import { createHash } from "crypto";
import bcrypt from "bcryptjs";
import { kvGet, kvSet, kvGetMany } from "./storage";
import { Agent, Brain, CollectionName, COLLECTIONS, emptyBrain, LogEntry } from "./types";
import { uid } from "./utils";

/*
 * Blob layout
 *   accounts/{username}            -> { username, passwordHash, createdAt }
 *   keys/{sha256(agentKey)}        -> { username, agentId }   (key -> owner index)
 *   users/{username}/data/{coll}   -> JSON for one collection (profile, agents, tasks, ...)
 *   users/{username}/uploads/...   -> user-uploaded media (archive / exchange)
 * Each key is a folder of immutable versions, see lib/storage.ts.
 */

interface Account {
  username: string;
  passwordHash: string;
  createdAt: number;
}

const dataKey = (u: string, c: CollectionName) => `users/${u}/data/${c}`;
const hashKey = (key: string) => createHash("sha256").update(key).digest("hex");

/* ---------- accounts ---------- */

export async function accountExists(username: string) {
  return (await kvGet<Account>(`accounts/${username}`)) !== null;
}

export async function createAccount(username: string, password: string) {
  const passwordHash = await bcrypt.hash(password, 10);
  await kvSet(`accounts/${username}`, { username, passwordHash, createdAt: Date.now() } satisfies Account);
}

export async function verifyLogin(username: string, password: string) {
  const acc = await kvGet<Account>(`accounts/${username}`);
  if (!acc) return false;
  return bcrypt.compare(password, acc.passwordHash);
}

/* ---------- collections ---------- */

export async function loadBrain(username: string): Promise<Brain> {
  const raw = await kvGetMany(`users/${username}/data/`);
  const brain = emptyBrain() as unknown as Record<string, unknown>;
  for (const c of COLLECTIONS) {
    const v = raw[dataKey(username, c)];
    if (v !== undefined && v !== null) brain[c] = v;
  }
  const b = brain as unknown as Brain;
  b.profile = { ...emptyBrain().profile, ...b.profile, avatar: { ...emptyBrain().profile.avatar, ...(b.profile?.avatar || {}) } };
  return b;
}

export async function getCol<C extends CollectionName>(username: string, c: C): Promise<Brain[C]> {
  const v = await kvGet<Brain[C]>(dataKey(username, c));
  return v ?? emptyBrain()[c];
}

export async function setCol<C extends CollectionName>(username: string, c: C, value: Brain[C]) {
  await kvSet(dataKey(username, c), value);
}

/** Read-modify-write one collection. The callback may return a result value. */
export async function mutate<C extends CollectionName, R = void>(
  username: string,
  c: C,
  fn: (value: Brain[C]) => R,
): Promise<R> {
  const value = await getCol(username, c);
  const result = fn(value);
  await setCol(username, c, value);
  return result;
}

/* ---------- agent keys ---------- */

export async function indexAgentKey(username: string, agentId: string, key: string) {
  await kvSet(`keys/${hashKey(key)}`, { username, agentId });
}

export type AgentAuth =
  | { ok: true; username: string; agent: Agent; agents: Agent[] }
  | { ok: false; status: number; error: string };

export async function resolveAgent(name: string | null, key: string | null): Promise<AgentAuth> {
  if (!name || !key) return { ok: false, status: 400, error: "نام (name) و کلید (key) لازم است." };
  const idx = await kvGet<{ username: string; agentId: string }>(`keys/${hashKey(key.trim())}`);
  if (!idx) return { ok: false, status: 401, error: "کلید نامعتبر است." };
  const agents = await getCol(idx.username, "agents");
  const agent = agents.find((a) => a.id === idx.agentId);
  if (!agent || agent.key !== key.trim()) return { ok: false, status: 401, error: "کلید نامعتبر است." };
  if (agent.name.trim().toLowerCase() !== name.trim().toLowerCase())
    return { ok: false, status: 401, error: "نام ایجنت با این کلید هم‌خوانی ندارد." };
  if (agent.revoked) return { ok: false, status: 403, error: "این کلید توسط کاربر لغو شده است." };
  return { ok: true, username: idx.username, agent, agents };
}

/* ---------- entry log ---------- */

const LOG_LIMIT = 600;
const SEEN_THROTTLE = 5 * 60 * 1000;
/** A gap longer than this between two agent requests starts a new «visit». */
export const VISIT_GAP = 30 * 60 * 1000;

/** The cutoff for «new since your last visit» as it will be after this request. */
export function visitCutoff(agent: Agent, now = Date.now()): number {
  if (!agent.lastSeen || now - agent.lastSeen > VISIT_GAP) return agent.lastSeen || 0;
  return agent.prevVisit ?? agent.joinedAt ?? 0;
}

export async function addLog(username: string, entry: Omit<LogEntry, "id" | "at">) {
  await mutate(username, "log", (log) => {
    log.unshift({ ...entry, id: uid(8), at: Date.now() });
    log.splice(LOG_LIMIT);
  });
}

/**
 * Called on every agent visit: marks first join, updates lastSeen (throttled so
 * reads don't rewrite blobs constantly) and logs the read. Returns true on first join.
 */
export async function touchAgent(username: string, agent: Agent, kind: "read" | "write", detail: string) {
  const now = Date.now();
  const firstJoin = !agent.joinedAt;
  const needSeen = firstJoin || !agent.lastSeen || now - agent.lastSeen > SEEN_THROTTLE || kind === "write";
  if (needSeen) {
    await mutate(username, "agents", (agents) => {
      const a = agents.find((x) => x.id === agent.id);
      if (!a) return;
      if (!a.joinedAt) a.joinedAt = now;
      if (!a.lastSeen || now - a.lastSeen > VISIT_GAP) a.prevVisit = a.lastSeen || 0;
      a.lastSeen = now;
      if (kind === "write") a.lastWrite = now;
    });
  }
  if (firstJoin) await addLog(username, { agentId: agent.id, agentName: agent.name, action: "join", detail: "اولین ورود؛ یک لوب تازه به مغز اضافه شد 🧠" });
  // Reads are logged at most once per throttle window to keep the log useful.
  if (kind === "read" && needSeen) await addLog(username, { agentId: agent.id, agentName: agent.name, action: "read", detail });
  return firstJoin;
}

/** «Mark everything as seen»: moves the agent's new-since cutoff to now. */
export async function markAgentSeen(username: string, agentId: string) {
  const now = Date.now();
  await mutate(username, "agents", (agents) => {
    const a = agents.find((x) => x.id === agentId);
    if (a) {
      a.prevVisit = now;
      a.lastSeen = now;
    }
  });
}

export const agentKeyFingerprint = (key: string) => hashKey(key.trim()).slice(0, 24);
