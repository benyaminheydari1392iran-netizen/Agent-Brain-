import "server-only";
import { getCol, indexAgentKey, mutate } from "./brain";
import { deleteUpload } from "./storage";
import { Access, AvatarConfig, Profile, TaskStatus } from "./types";
import { AGENT_COLORS, clip, newAgentKey, uid } from "./utils";

/* Dashboard operations, dispatched from POST /api/u { op, ...args } */

type Args = Record<string, unknown>;
export class OpError extends Error {}

const s = (v: unknown, max = 500) => clip(v, max);
const STATUSES: TaskStatus[] = ["done", "doing", "incomplete", "todo"];
const fail = (msg: string): never => {
  throw new OpError(msg);
};

function pick<T extends { id: string }>(list: T[], id: unknown): T {
  const item = list.find((x) => x.id === id);
  if (!item) fail("مورد پیدا نشد.");
  return item as T;
}
function remove<T extends { id: string }>(list: T[], id: unknown) {
  const i = list.findIndex((x) => x.id === id);
  if (i >= 0) return list.splice(i, 1)[0];
  return undefined;
}

export async function runUserOp(u: string, op: string, a: Args): Promise<unknown> {
  const now = Date.now();
  switch (op) {
    /* ---------- profile ---------- */
    case "profile.update": {
      const p = (a.profile || {}) as Partial<Profile>;
      return mutate(u, "profile", (prof) => {
        if (p.firstName !== undefined) prof.firstName = s(p.firstName, 60);
        if (p.lastName !== undefined) prof.lastName = s(p.lastName, 60);
        if (p.age !== undefined) prof.age = s(p.age, 3);
        if (p.job !== undefined) prof.job = s(p.job, 80);
        if (p.avatar) {
          const av = p.avatar as Partial<AvatarConfig>;
          prof.avatar = { ...prof.avatar, ...Object.fromEntries(Object.entries(av).map(([k, v]) => [k, s(v, 20)])) } as AvatarConfig;
        }
      });
    }

    /* ---------- agents / keys ---------- */
    case "agent.create": {
      const name = s(a.name, 40);
      if (!name) fail("نام ایجنت لازم است.");
      const agents = await getCol(u, "agents");
      if (agents.some((x) => x.name.trim().toLowerCase() === name.toLowerCase())) fail("ایجنتی با این نام داری.");
      const id = uid();
      const key = newAgentKey();
      const access: Access = a.access === "read" ? "read" : "write";
      const color = s(a.color, 20) || AGENT_COLORS[agents.length % AGENT_COLORS.length];
      await indexAgentKey(u, id, key);
      await mutate(u, "agents", (list) => {
        list.push({ id, name, key, access, color, role: s(a.role, 120), revoked: false, createdAt: now });
      });
      return { id, key };
    }
    case "agent.update": {
      if (a.name !== undefined) {
        const agents = await getCol(u, "agents");
        const n = s(a.name, 40);
        if (!n) fail("نام ایجنت لازم است.");
        if (agents.some((x) => x.id !== a.id && x.name.trim().toLowerCase() === n.toLowerCase())) fail("ایجنتی با این نام داری.");
      }
      return mutate(u, "agents", (list) => {
        const ag = pick(list, a.id);
        if (a.name !== undefined) ag.name = s(a.name, 40);
        if (a.access === "read" || a.access === "write") ag.access = a.access;
        if (a.color !== undefined) ag.color = s(a.color, 20);
        if (a.role !== undefined) ag.role = s(a.role, 120);
        if (typeof a.revoked === "boolean") ag.revoked = a.revoked;
      });
    }
    case "agent.rotateKey": {
      const key = newAgentKey();
      await mutate(u, "agents", (list) => {
        pick(list, a.id).key = key;
      });
      await indexAgentKey(u, String(a.id), key);
      return { key };
    }

    /* ---------- memories ---------- */
    case "memory.create": {
      const text = s(a.text, 2000);
      if (!text) fail("متن لازم است.");
      const id = uid();
      await mutate(u, "memories", (m) => {
        m.push({ id, by: "user", text, aboutUser: Boolean(a.aboutUser), key: s(a.key, 60) || undefined, shared: Boolean(a.shared) || undefined, createdAt: now });
      });
      return { id };
    }
    case "memory.update":
      return mutate(u, "memories", (m) => {
        const mem = pick(m, a.id);
        if (a.text !== undefined) mem.text = s(a.text, 2000);
        if (a.key !== undefined) mem.key = s(a.key, 60) || undefined;
        if (typeof a.shared === "boolean") mem.shared = a.shared || undefined;
        if (typeof a.rejected === "boolean") mem.rejected = a.rejected || undefined;
        mem.updatedAt = now;
      });
    case "memory.delete":
      return mutate(u, "memories", (m) => void remove(m, a.id));
    case "memory.resolve":
      // user picks the correct fact among conflicting about_user memories
      return mutate(u, "memories", (m) => {
        const keep = pick(m, a.keepId);
        const k = (keep.key || "").trim().toLowerCase();
        m.forEach((x) => {
          if (x.aboutUser && x.key && x.key.trim().toLowerCase() === k) x.rejected = x.id === keep.id ? undefined : true;
        });
      });

    /* ---------- tasks ---------- */
    case "task.create": {
      const title = s(a.title, 300);
      if (!title) fail("عنوان لازم است.");
      const status = STATUSES.includes(a.status as TaskStatus) ? (a.status as TaskStatus) : "todo";
      const id = uid();
      await mutate(u, "tasks", (t) => {
        t.unshift({ id, title, status, agentId: s(a.agentId, 40) || undefined, by: "user", history: [{ at: now, by: "user", note: "ایجاد شد توسط کاربر" }], createdAt: now, updatedAt: now });
      });
      return { id };
    }
    case "task.update": {
      const agents = await getCol(u, "agents");
      return mutate(u, "tasks", (t) => {
        const task = pick(t, a.id);
        const notes: string[] = [];
        if (a.title !== undefined) task.title = s(a.title, 300);
        if (STATUSES.includes(a.status as TaskStatus) && a.status !== task.status) {
          notes.push(`وضعیت: ${task.status} → ${a.status}`);
          task.status = a.status as TaskStatus;
        }
        if (a.reason !== undefined) task.reason = s(a.reason, 500) || undefined;
        if (a.progress !== undefined) task.progress = Math.max(0, Math.min(100, Number(a.progress) || 0));
        if (a.agentId !== undefined && a.agentId !== task.agentId) {
          const ag = agents.find((x) => x.id === a.agentId);
          notes.push(`واگذار شد به ${ag ? ag.name : "کاربر"}`);
          task.agentId = ag ? ag.id : undefined;
        }
        task.updatedAt = now;
        if (notes.length) task.history.push({ at: now, by: "user", note: notes.join(" · ") });
      });
    }
    case "task.delete":
      return mutate(u, "tasks", (t) => void remove(t, a.id));

    /* ---------- ideas ---------- */
    case "idea.create": {
      const text = s(a.text, 1000);
      if (!text) fail("متن لازم است.");
      const id = uid();
      await mutate(u, "ideas", (i) => {
        i.unshift({ id, text, by: "user", status: "seed", leaves: [], createdAt: now });
      });
      return { id };
    }
    case "idea.leaf": {
      const text = s(a.text, 1000);
      if (!text) fail("متن لازم است.");
      return mutate(u, "ideas", (i) => {
        pick(i, a.id).leaves.push({ id: uid(8), text, by: "user", at: now });
      });
    }
    case "idea.accept":
      return mutate(u, "ideas", (i) => void (pick(i, a.id).status = "seed"));
    case "idea.reject":
      return mutate(u, "ideas", (i) => void (pick(i, a.id).status = "rejected"));
    case "idea.delete":
      return mutate(u, "ideas", (i) => void remove(i, a.id));
    case "idea.toTask": {
      const ideas = await getCol(u, "ideas");
      const idea = pick(ideas, a.id);
      const taskId = uid();
      await mutate(u, "tasks", (t) => {
        t.unshift({ id: taskId, title: idea.text, status: "todo", agentId: s(a.agentId, 40) || (idea.by !== "user" ? idea.by : undefined), by: "user", history: [{ at: now, by: "user", note: "از یک ایده‌ی شکوفه‌داده ساخته شد 🌸" }], createdAt: now, updatedAt: now });
      });
      await mutate(u, "ideas", (i) => {
        const x = pick(i, a.id);
        x.status = "tasked";
        x.taskId = taskId;
      });
      return { taskId };
    }

    /* ---------- chats ---------- */
    case "chat.delete":
      return mutate(u, "chats", (c) => void remove(c, a.id));

    /* ---------- mail ---------- */
    case "mail.send": {
      const text = s(a.text, 3000);
      if (!text || !a.to) fail("گیرنده و متن لازم است.");
      const id = uid();
      await mutate(u, "mails", (m) => {
        m.unshift({ id, from: "user", to: s(a.to, 40), text, createdAt: now });
      });
      return { id };
    }
    case "mail.delete":
      return mutate(u, "mails", (m) => void remove(m, a.id));

    /* ---------- calendar ---------- */
    case "event.create": {
      const title = s(a.title, 200);
      const date = s(a.date, 10);
      if (!title || !/^\d{4}-\d{2}-\d{2}$/.test(date)) fail("عنوان و تاریخ لازم است.");
      const id = uid();
      await mutate(u, "events", (e) => {
        e.push({ id, title, date, time: s(a.time, 5) || undefined, by: "user", createdAt: now });
      });
      return { id };
    }
    case "event.delete":
      return mutate(u, "events", (e) => void remove(e, a.id));

    /* ---------- archives ---------- */
    case "file.add": {
      const col = a.col === "exchange" ? "exchange" : "archive";
      const url = s(a.url, 2000);
      if (!/^https?:\/\//.test(url)) fail("لینک نامعتبر است.");
      const pathname = s(a.pathname, 500);
      if (pathname && !pathname.startsWith(`users/${u}/`)) fail("مسیر فایل نامعتبر است.");
      const id = uid();
      await mutate(u, col, (f) => {
        f.unshift({ id, url, title: s(a.title, 200) || "فایل", by: "user", contentType: s(a.contentType, 100) || undefined, size: Number(a.size) || undefined, pathname: pathname || undefined, createdAt: now });
      });
      return { id };
    }
    case "file.delete": {
      const col = a.col === "exchange" ? "exchange" : "archive";
      const removed = await mutate(u, col, (f) => remove(f, a.id));
      if (removed?.pathname) await deleteUpload(removed.url);
      return null;
    }

    /* ---------- duties / automations ---------- */
    case "duty.create": {
      const title = s(a.title, 200);
      if (!title || !a.agentId) fail("عنوان و ایجنت لازم است.");
      const id = uid();
      await mutate(u, "duties", (d) => {
        d.push({ id, agentId: s(a.agentId, 40), title, schedule: s(a.schedule, 120) || undefined, description: s(a.description, 2000) || undefined, createdAt: now });
      });
      return { id };
    }
    case "duty.update":
      return mutate(u, "duties", (d) => {
        const x = pick(d, a.id);
        if (a.title !== undefined) x.title = s(a.title, 200);
        if (a.schedule !== undefined) x.schedule = s(a.schedule, 120) || undefined;
        if (a.description !== undefined) x.description = s(a.description, 2000) || undefined;
        if (a.agentId !== undefined) x.agentId = s(a.agentId, 40);
      });
    case "duty.delete":
      return mutate(u, "duties", (d) => void remove(d, a.id));

    /* ---------- tastes ---------- */
    case "taste.create": {
      const text = s(a.text, 500);
      if (!text) fail("متن لازم است.");
      const id = uid();
      await mutate(u, "tastes", (t) => {
        t.push({ id, text, category: s(a.category, 40) || "متفرقه", by: "user", accepted: true, createdAt: now });
      });
      return { id };
    }
    case "taste.update":
      return mutate(u, "tastes", (t) => {
        const x = pick(t, a.id);
        if (a.text !== undefined) x.text = s(a.text, 500);
        if (a.category !== undefined) x.category = s(a.category, 40) || "متفرقه";
        if (typeof a.accepted === "boolean") x.accepted = a.accepted;
      });
    case "taste.delete":
      return mutate(u, "tastes", (t) => void remove(t, a.id));

    /* ---------- rules ---------- */
    case "rule.create": {
      const text = s(a.text, 600);
      if (!text) fail("متن لازم است.");
      const id = uid();
      await mutate(u, "rules", (r) => {
        r.push({ id, text, by: "user", approved: true, createdAt: now });
      });
      return { id };
    }
    case "rule.update":
      return mutate(u, "rules", (r) => {
        const x = pick(r, a.id);
        if (a.text !== undefined) x.text = s(a.text, 600);
        if (typeof a.approved === "boolean") x.approved = a.approved;
      });
    case "rule.delete":
      return mutate(u, "rules", (r) => void remove(r, a.id));

    /* ---------- log ---------- */
    case "log.clear":
      return mutate(u, "log", (l) => void l.splice(0));

    default:
      fail("عملیات ناشناخته.");
  }
}
