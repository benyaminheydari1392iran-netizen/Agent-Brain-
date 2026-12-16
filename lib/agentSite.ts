// Sections of the agent site + the «new since your last visit» feed. Pure functions.
import type { Agent, Brain } from "./types";
import { actorName } from "./derive";
import { clip } from "./utils";

export interface Section {
  slug: string; // URL under /agent
  emoji: string;
  fa: string;
  en: string;
}

export const SECTIONS: Section[] = [
  { slug: "", emoji: "🏠", fa: "خانه", en: "Home" },
  { slug: "rules", emoji: "📜", fa: "قوانین و نکات", en: "Rules" },
  { slug: "tasks", emoji: "✅", fa: "کارها", en: "Tasks" },
  { slug: "mail", emoji: "📬", fa: "صندوق نامه", en: "Mailbox" },
  { slug: "duties", emoji: "🎯", fa: "وظایف و اتوماسیون‌ها", en: "Duties" },
  { slug: "brain", emoji: "🧠", fa: "مغز و حافظه", en: "Brain & memory" },
  { slug: "profile", emoji: "👤", fa: "پروفایل کاربر", en: "User profile" },
  { slug: "tastes", emoji: "🎨", fa: "علایق و سلیقه‌ها", en: "Tastes" },
  { slug: "ideas", emoji: "💡", fa: "ایده‌ها", en: "Ideas" },
  { slug: "chats", emoji: "💬", fa: "مباحث (خلاصه‌ی گفتگوها)", en: "Discussions" },
  { slug: "calendar", emoji: "📅", fa: "تقویم", en: "Calendar" },
  { slug: "archive", emoji: "🗂️", fa: "آرشیو کاربر", en: "User archive" },
  { slug: "exchange", emoji: "🔁", fa: "آرشیو تبادل", en: "Agent file exchange" },
  { slug: "everything", emoji: "📄", fa: "همه در یک صفحه", en: "Everything (one page)" },
];

export const sectionHref = (slug: string) => (slug ? `/agent/${slug}` : "/agent");

/** Where to go after each kind of write («what next»). */
export const NEXT_STEP: Record<string, { href: string; fa: string; en: string }> = {
  memory: { href: "/agent/chats", fa: "در پایان گفتگو خلاصه‌اش را ثبت کن", en: "At the end of the chat, save a summary" },
  taste: { href: "/agent/brain", fa: "چیز دیگری برای یادسپاری هست؟ ثبت حافظه", en: "Anything else to remember? Save memory" },
  rule: { href: "/agent", fa: "برگرد به خانه و روال «از اینجا شروع کن»", en: "Back to Home / Start here" },
  task: { href: "/agent/chats", fa: "خلاصه‌ی گفتگو را ثبت کن", en: "Save the chat summary" },
  idea: { href: "/agent/tasks", fa: "کارهای باز را چک کن", en: "Check open tasks" },
  chat: { href: "/agent/tasks", fa: "وضعیت کارها را به‌روز کن", en: "Update task statuses" },
  mail: { href: "/agent", fa: "برگرد به خانه", en: "Back to Home" },
  event: { href: "/agent/tasks", fa: "اگر کاری لازم است، کار بساز", en: "Create a task if needed" },
  file: { href: "/agent/mail", fa: "به ایجنت دیگر خبر بده (نامه)", en: "Tell the other agent (mail)" },
  seen: { href: "/agent/tasks", fa: "برو سراغ کارهایت", en: "Go to your tasks" },
};

export interface FeedItem {
  at: number;
  by: string;
  byName: string;
  kind: string; // fa label
  text: string;
  href: string;
}

/** Everything written by the user or other agents after `since` (newest first). */
export function newSince(brain: Brain, me: Agent, since: number, limit = 40): FeedItem[] {
  const out: FeedItem[] = [];
  const add = (at: number, by: string, kind: string, text: string, href: string) => {
    if (at > since && by !== me.id) out.push({ at, by, byName: actorName(brain, by), kind, text: clip(text, 140), href });
  };
  brain.memories.forEach((m) => add(m.createdAt, m.by, m.aboutUser ? "دانسته درباره‌ی کاربر" : "حافظه", m.text, m.aboutUser ? "/agent/profile" : "/agent/brain"));
  brain.tasks.forEach((t) => {
    if (t.createdAt > since && t.by !== me.id) add(t.createdAt, t.by, t.agentId === me.id ? "کار تازه برای تو" : "کار تازه", t.title, `/agent/tasks/${t.id}`);
    else {
      const h = [...t.history].reverse().find((x) => x.at > since && x.by !== me.id && x.at !== t.createdAt);
      if (h) add(h.at, h.by, "به‌روزرسانی کار", `${t.title} — ${h.note}`, `/agent/tasks/${t.id}`);
    }
  });
  brain.ideas.forEach((i) => {
    add(i.createdAt, i.by, "ایده", i.text, "/agent/ideas");
    i.leaves.forEach((l) => add(l.at, l.by, "برگ ایده", `${l.text} (روی: ${clip(i.text, 40)})`, "/agent/ideas"));
  });
  brain.chats.forEach((c) => add(c.createdAt, c.by, "خلاصه‌ی گفتگو", `${c.title} — ${c.summary}`, "/agent/chats"));
  brain.mails.filter((m) => m.to === me.id || m.to === "all").forEach((m) => add(m.createdAt, m.from, "📬 نامه برای تو", m.text, "/agent/mail"));
  brain.events.forEach((e) => add(e.createdAt, e.by, "رویداد تقویم", `${e.title} (${e.date}${e.time ? " " + e.time : ""})`, "/agent/calendar"));
  brain.archive.forEach((f) => add(f.createdAt, f.by, "فایل آرشیو", f.title, "/agent/archive"));
  brain.exchange.forEach((f) => add(f.createdAt, f.by, "فایل تبادل", f.title, "/agent/exchange"));
  brain.duties.filter((d) => d.agentId === me.id || d.agentId === "all").forEach((d) => add(d.createdAt, "user", "وظیفه‌ی تازه برای تو", d.title, "/agent/duties"));
  brain.tastes.forEach((t) => add(t.createdAt, t.by, "سلیقه", `[${t.category}] ${t.text}`, "/agent/tastes"));
  brain.rules.filter((r) => r.approved).forEach((r) => add(r.createdAt, r.by, "📜 قانون", r.text, "/agent/rules"));
  return out.sort((a, b) => b.at - a.at).slice(0, limit);
}
