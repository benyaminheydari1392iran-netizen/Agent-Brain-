// Derived views of a brain, used by the dashboard and the agent read page.
import { Agent, Brain, Memory } from "./types";
import { normalizeText, faNum } from "./utils";

export function actorName(brain: Pick<Brain, "agents">, by: string): string {
  if (by === "user") return "کاربر";
  if (by === "all") return "همه‌ی ایجنت‌ها";
  return brain.agents.find((a) => a.id === by)?.name || "ایجنت حذف‌شده";
}

export function actorColor(brain: Pick<Brain, "agents">, by?: string): string {
  if (!by || by === "user") return "#ffd43b";
  return brain.agents.find((a) => a.id === by)?.color || "#adb5bd";
}

export interface SharedFact {
  text: string;
  by: string[];
  ids: string[];
}

/** Golden core: memories flagged shared, or the same fact written by 2+ different actors. */
export function sharedCore(memories: Memory[]): SharedFact[] {
  const groups = new Map<string, SharedFact>();
  for (const m of memories) {
    if (m.rejected) continue;
    const k = normalizeText(m.text);
    const g = groups.get(k) || { text: m.text, by: [], ids: [] };
    if (!g.by.includes(m.by)) g.by.push(m.by);
    g.ids.push(m.id);
    groups.set(k, g);
  }
  const flagged = new Set(memories.filter((m) => m.shared && !m.rejected).map((m) => normalizeText(m.text)));
  return Array.from(groups.entries())
    .filter(([k, g]) => g.by.length >= 2 || flagged.has(k))
    .map(([, g]) => g);
}

export interface Conflict {
  key: string;
  memories: Memory[];
  agentIds: string[];
}

/** Two actors wrote different about_user facts with the same `key`. */
export function conflicts(memories: Memory[]): Conflict[] {
  const byKey = new Map<string, Memory[]>();
  for (const m of memories) {
    if (!m.aboutUser || !m.key || m.rejected) continue;
    const k = normalizeText(m.key);
    byKey.set(k, [...(byKey.get(k) || []), m]);
  }
  const out: Conflict[] = [];
  byKey.forEach((list, key) => {
    const texts = new Set(list.map((m) => normalizeText(m.text)));
    const actors = Array.from(new Set(list.map((m) => m.by)));
    if (texts.size > 1 && actors.length > 1) out.push({ key, memories: list, agentIds: actors });
  });
  return out;
}

export const HOUR = 3600_000;
export const DAY = 24 * HOUR;

export function agentActivity(a: Agent, now = Date.now()): "active" | "idle" | "sleeping" | "new" | "revoked" {
  if (a.revoked) return "revoked";
  if (!a.lastSeen) return "new";
  if (now - a.lastSeen < HOUR) return "active";
  if (now - a.lastSeen > 3 * DAY) return "sleeping";
  return "idle";
}

export function badges(brain: Brain): { label: string; emoji: string }[] {
  const out: { label: string; emoji: string }[] = [];
  const lobes = brain.agents.filter((a) => a.joinedAt).length;
  const done = brain.tasks.filter((t) => t.status === "done").length;
  if (lobes >= 1) out.push({ emoji: "🧠", label: `مغز ${faNum(lobes)} لوبه` });
  for (const n of [500, 100, 50, 10, 1]) {
    if (done >= n) {
      out.push({ emoji: "🏆", label: `${faNum(n)} کار انجام‌شده` });
      break;
    }
  }
  if (brain.memories.length >= 50) out.push({ emoji: "📚", label: "حافظه‌ی فیل" });
  else if (brain.memories.length >= 10) out.push({ emoji: "💭", label: "خاطره‌باز" });
  if (brain.ideas.filter((i) => i.leaves.length >= 3).length) out.push({ emoji: "🌸", label: "باغبان ایده" });
  if (brain.chats.length >= 20) out.push({ emoji: "💬", label: "پرحرف" });
  if (brain.rules.filter((r) => r.approved).length >= 3) out.push({ emoji: "📜", label: "قانون‌گذار" });
  return out;
}

export function activeToday(brain: Brain, now = Date.now()) {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  return brain.agents.filter((a) => (a.lastSeen || 0) >= start.getTime()).length;
}
