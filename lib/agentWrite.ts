import "server-only";
import { createHash } from "crypto";
import { addLog, getCol, mutate, resolveAgent, touchAgent } from "./brain";
import { Agent, TaskStatus } from "./types";
import { clip, uid } from "./utils";

export type Params = Record<string, string | undefined>;
export interface WriteResult {
  status: number;
  text: string;
  id?: string;
}

const STATUSES: TaskStatus[] = ["done", "doing", "incomplete", "todo"];
const TYPES = ["memory", "taste", "rule", "task", "idea", "chat", "mail", "event", "file"] as const;
type WriteType = (typeof TYPES)[number];

const ok = (id: string, extra = ""): WriteResult => ({ status: 200, id, text: `ثبت شد ✅\nid: ${id}${extra ? "\n" + extra : ""}` });
const bad = (text: string, status = 400): WriteResult => ({ status, text: `خطا ❌ ${text}` });
const truthy = (v?: string) => v === "1" || v === "true" || v === "yes";

function findAgentByName(agents: Agent[], n?: string) {
  if (!n) return undefined;
  const k = n.trim().toLowerCase();
  return agents.find((a) => a.name.trim().toLowerCase() === k || a.id === n);
}

/** Entry point for /api/a/write (GET query or POST JSON). */
export async function agentWrite(params: Params): Promise<WriteResult> {
  const auth = await resolveAgent(params.name ?? null, params.key ?? null);
  if (!auth.ok) return bad(auth.error, auth.status);
  return agentWriteAs(auth, params);
}

/** Same as agentWrite but for an agent that is already authenticated (agent site session). */
export async function agentWriteAs(auth: { username: string; agent: Agent; agents: Agent[] }, params: Params): Promise<WriteResult> {
  const { username, agent, agents } = auth;
  const type = (params.type || "").trim() as WriteType;

  if (agent.access !== "write") {
    await addLog(username, { agentId: agent.id, agentName: agent.name, action: "denied", detail: `تلاش برای نوشتن (${type || "?"}) با کلید فقط‌خواندنی` });
    return bad("این کلید فقط‌خواندنی است و اجازه‌ی نوشتن ندارد.", 403);
  }
  if (!TYPES.includes(type)) {
    if (type === ("duty" as WriteType)) return bad("وظایف (duty) را فقط کاربر تعیین می‌کند.", 403);
    return bad(`type نامعتبر است. یکی از: ${TYPES.join(", ")}`);
  }

  // De-duplicate identical writes within 3 minutes (link previews, retries, double opens).
  const sigSource = JSON.stringify(Object.entries(params).filter(([k]) => k !== "key" && k !== "format").sort());
  const sig = createHash("sha1").update(agent.id + sigSource).digest("hex").slice(0, 16);
  const recent = (await getCol(username, "log")).find((e) => e.sig === sig && Date.now() - e.at < 3 * 60_000);
  if (recent) {
    const id = /id:(\S+)/.exec(recent.detail)?.[1] || "";
    return { status: 200, id, text: `قبلاً ثبت شده ✅ (تکراری نادیده گرفته شد)\nid: ${id}` };
  }

  const now = Date.now();
  const by = agent.id;
  let res: WriteResult;

  switch (type) {
    case "memory": {
      const text = clip(params.text, 2000);
      if (!text) return bad("text لازم است.");
      const id = uid();
      await mutate(username, "memories", (m) => {
        m.push({ id, by, text, aboutUser: truthy(params.about_user), key: clip(params.fact, 60) || undefined, shared: truthy(params.shared) || undefined, createdAt: now });
      });
      res = ok(id);
      break;
    }
    case "taste": {
      const text = clip(params.text, 500);
      if (!text) return bad("text لازم است.");
      const id = uid();
      await mutate(username, "tastes", (t) => {
        t.push({ id, by, text, category: clip(params.category, 40) || "متفرقه", accepted: false, createdAt: now });
      });
      res = ok(id, "(پیشنهاد سلیقه؛ منتظر تأیید کاربر)");
      break;
    }
    case "rule": {
      const text = clip(params.text, 600);
      if (!text) return bad("text لازم است.");
      const id = uid();
      await mutate(username, "rules", (r) => {
        r.push({ id, by, text, approved: false, createdAt: now });
      });
      res = ok(id, "(پیشنهاد قانون؛ بعد از تأیید کاربر اجرایی می‌شود)");
      break;
    }
    case "task": {
      const status = params.status as TaskStatus | undefined;
      if (status && !STATUSES.includes(status)) return bad("status باید یکی از done|doing|incomplete|todo باشد.");
      const assignee = params.agent ? findAgentByName(agents, params.agent) : undefined;
      if (params.agent && !assignee) return bad(`ایجنتی به نام «${params.agent}» پیدا نشد.`);
      const progress = params.progress != null && params.progress !== "" ? Math.max(0, Math.min(100, Number(params.progress) || 0)) : undefined;
      if (params.id) {
        const found = await mutate(username, "tasks", (tasks) => {
          const t = tasks.find((x) => x.id === params.id);
          if (!t) return false;
          const notes: string[] = [];
          if (params.title) { t.title = clip(params.title, 300); notes.push("عنوان تغییر کرد"); }
          if (status && status !== t.status) { notes.push(`وضعیت: ${t.status} → ${status}`); t.status = status; }
          if (params.reason !== undefined) t.reason = clip(params.reason, 500) || undefined;
          if (progress !== undefined) t.progress = progress;
          if (assignee && assignee.id !== t.agentId) { notes.push(`واگذار شد به ${assignee.name}`); t.agentId = assignee.id; }
          if (params.note) notes.push(clip(params.note, 300));
          t.updatedAt = now;
          t.history.push({ at: now, by, note: notes.join(" · ") || "به‌روزرسانی" });
          return true;
        });
        if (!found) return bad("کاری با این id پیدا نشد.", 404);
        res = ok(params.id, "(کار به‌روزرسانی شد)");
      } else {
        const title = clip(params.title || params.text, 300);
        if (!title) return bad("title لازم است.");
        const id = uid();
        await mutate(username, "tasks", (tasks) => {
          tasks.unshift({
            id, title, status: status || "todo", reason: clip(params.reason, 500) || undefined, progress,
            agentId: assignee?.id || by, chatId: clip(params.chat, 40) || undefined, by,
            history: [{ at: now, by, note: `ایجاد شد${params.chat ? ` از گفتگوی ${params.chat}` : ""}` }],
            createdAt: now, updatedAt: now,
          });
        });
        res = ok(id);
      }
      break;
    }
    case "idea": {
      const text = clip(params.text, 1000);
      if (!text) return bad("text لازم است.");
      if (params.id) {
        const leafId = uid(8);
        const found = await mutate(username, "ideas", (ideas) => {
          const i = ideas.find((x) => x.id === params.id);
          if (!i) return false;
          i.leaves.push({ id: leafId, text, by, at: now });
          return true;
        });
        if (!found) return bad("ایده‌ای با این id پیدا نشد.", 404);
        res = ok(params.id, `🍃 برگ تازه اضافه شد (leaf: ${leafId})`);
      } else {
        const id = uid();
        await mutate(username, "ideas", (ideas) => {
          ideas.unshift({ id, text, by, status: "suggested", leaves: [], createdAt: now });
        });
        res = ok(id, "(ایده‌ی پیشنهادی؛ منتظر تأیید کاربر)");
      }
      break;
    }
    case "chat": {
      const title = clip(params.title, 200);
      const summary = clip(params.summary, 300);
      if (!title && !summary) return bad("title و summary لازم است.");
      const id = uid();
      const tags = clip(params.tags, 300).split(/[,،#]/).map((s) => s.trim()).filter(Boolean).slice(0, 10);
      await mutate(username, "chats", (chats) => {
        chats.unshift({ id, by, title: title || summary.slice(0, 60), summary, details: clip(params.details, 5000) || undefined, mood: clip(params.mood, 8) || undefined, tags, relatedId: clip(params.related, 40) || undefined, createdAt: now });
        chats.splice(1000);
      });
      res = ok(id);
      break;
    }
    case "mail": {
      const text = clip(params.text, 3000);
      if (!text) return bad("text لازم است.");
      const toRaw = (params.to || "").trim();
      let to: string;
      if (["user", "کاربر"].includes(toRaw.toLowerCase())) to = "user";
      else if (toRaw.toLowerCase() === "all" || toRaw === "همه") to = "all";
      else {
        const target = findAgentByName(agents, toRaw);
        if (!target) return bad(`گیرنده‌ی «${toRaw}» پیدا نشد. to باید نام یک ایجنت، user یا all باشد.`);
        to = target.id;
      }
      const id = uid();
      await mutate(username, "mails", (mails) => {
        mails.unshift({ id, from: by, to, text, createdAt: now });
        mails.splice(1000);
      });
      res = ok(id, "✉️ نامه فرستاده شد");
      break;
    }
    case "event": {
      const title = clip(params.title, 200);
      const date = clip(params.date, 10);
      if (!title || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return bad("title و date (به شکل YYYY-MM-DD میلادی) لازم است.");
      const time = clip(params.time, 5);
      if (time && !/^\d{1,2}:\d{2}$/.test(time)) return bad("time باید به شکل HH:MM باشد.");
      const id = uid();
      await mutate(username, "events", (e) => {
        e.push({ id, title, date, time: time || undefined, by, createdAt: now });
      });
      res = ok(id);
      break;
    }
    case "file": {
      const url = clip(params.url, 2000);
      if (!/^https?:\/\//i.test(url)) return bad("url معتبر (http/https) لازم است.");
      const id = uid();
      await mutate(username, "exchange", (x) => {
        x.unshift({ id, url, title: clip(params.title, 200) || url.split("/").pop() || "فایل", by, createdAt: now });
      });
      res = ok(id, "(به آرشیو تبادل اضافه شد)");
      break;
    }
  }

  await touchAgent(username, agent, "write", "");
  const summary = clip(params.title || params.text || params.summary || params.url || "", 80);
  await addLog(username, { agentId: agent.id, agentName: agent.name, action: "write", detail: `${type}${params.id ? " (به‌روزرسانی)" : ""}: ${summary} id:${res.id}`, sig });
  return res;
}
