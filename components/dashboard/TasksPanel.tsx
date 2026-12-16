"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useDash } from "./context";
import { Panel, EmptyStateWrap } from "./shared";
import { ActorChip, AgentSelect } from "./AgentPicker";
import type { Task, TaskStatus } from "@/lib/types";
import { faNum, timeAgo, STATUS_LABEL } from "@/lib/utils";

const TABS: { s: TaskStatus; icon: React.ReactNode; color: string }[] = [
  { s: "done", icon: <span className="text-emerald-500">✔</span>, color: "from-emerald-400 to-green-500" },
  { s: "doing", icon: <motion.span className="inline-block text-sky-500" animate={{ rotate: 360 }} transition={{ duration: 3, repeat: Infinity, ease: "linear" }}>⚙</motion.span>, color: "from-sky-400 to-blue-500" },
  { s: "incomplete", icon: <span className="text-orange-500">◔</span>, color: "from-orange-400 to-amber-500" },
  { s: "todo", icon: <span className="text-slate-400">○</span>, color: "from-slate-300 to-slate-400" },
];

function TaskRow({ t }: { t: Task }) {
  const { op, brain, setHighlight } = useDash();
  const [open, setOpen] = useState(false);
  const chat = t.chatId ? brain.chats.find((c) => c.id === t.chatId) : undefined;
  const handlers = new Set(t.history.map((h) => h.by).concat(t.agentId ? [t.agentId] : []));
  return (
    <motion.li layout initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="glass-soft p-2.5" onMouseEnter={() => t.agentId && setHighlight(t.agentId)} onMouseLeave={() => setHighlight(null)}>
      <div className="flex items-start gap-2">
        <span className="mt-0.5 text-lg">{TABS.find((x) => x.s === t.status)?.icon}</span>
        <div className="min-w-0 flex-1">
          <p className={`text-sm font-bold ${t.status === "done" ? "line-through opacity-60" : ""}`}>{t.title}</p>
          {t.status === "incomplete" && (
            <div className="mt-1">
              <div className="h-2 overflow-hidden rounded-full bg-orange-200/60">
                <motion.div className="h-full rounded-full bg-gradient-to-l from-orange-400 to-amber-400" initial={{ width: 0 }} animate={{ width: `${t.progress ?? 0}%` }} />
              </div>
              <p className="mt-0.5 text-xs text-orange-700 dark:text-orange-300">{faNum(t.progress ?? 0)}٪ {t.reason ? `— ${t.reason}` : ""}</p>
            </div>
          )}
          <div className="mt-1 flex flex-wrap items-center gap-1">
            <ActorChip by={t.agentId || "user"} />
            <span className="muted text-[11px]">{timeAgo(t.updatedAt)}</span>
          </div>
        </div>
        <button onClick={() => setOpen((o) => !o)} className="btn-ghost btn-sm" title="جزئیات">{open ? "▲" : "⋯"}</button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="mt-2 space-y-2 border-t border-white/40 pt-2 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <label>وضعیت:</label>
                <select className="input !w-auto !py-1" value={t.status} onChange={(e) => op("task.update", { id: t.id, status: e.target.value })}>
                  {TABS.map((x) => <option key={x.s} value={x.s}>{STATUS_LABEL[x.s]}</option>)}
                </select>
                <label>مسئول:</label>
                <AgentSelect value={t.agentId} onChange={(v) => op("task.update", { id: t.id, agentId: v })} />
              </div>
              {t.status === "incomplete" && (
                <div className="flex gap-2">
                  <input type="number" min={0} max={100} className="input !w-20 !py-1" defaultValue={t.progress ?? 0} onBlur={(e) => op("task.update", { id: t.id, progress: e.target.value })} />
                  <input className="input !py-1" placeholder="دلیل ناقص بودن" defaultValue={t.reason} onBlur={(e) => e.target.value !== (t.reason || "") && op("task.update", { id: t.id, reason: e.target.value })} />
                </div>
              )}
              <div>
                <b>📜 تاریخچه</b>
                {chat && <p className="muted">از گفتگوی «{chat.title}» {chat.mood}</p>}
                <p className="muted">دست‌به‌دست شده بین: {Array.from(handlers).map((h) => <ActorChip key={h} by={h} />)}</p>
                <ul className="mt-1 space-y-0.5">
                  {t.history.slice().reverse().map((h, i) => (
                    <li key={i} className="flex gap-1"><span className="muted shrink-0">{timeAgo(h.at)}</span> <ActorChip by={h.by} showName={false} /> {h.note}</li>
                  ))}
                </ul>
              </div>
              <button className="btn-ghost btn-sm !text-rose-500" onClick={() => confirm("این کار حذف شود؟") && op("task.delete", { id: t.id })}>🗑 حذف</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.li>
  );
}

export default function TasksPanel() {
  const { brain, op } = useDash();
  const [tab, setTab] = useState<TaskStatus>("doing");
  const [title, setTitle] = useState("");
  const [agentId, setAgentId] = useState("");
  const list = brain.tasks.filter((t) => t.status === tab);
  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await op("task.create", { title, agentId, status: "todo" });
    setTitle("");
    setTab("todo");
  };
  return (
    <Panel title="کارها" emoji="✅" badge={<span className="chip">{faNum(brain.tasks.filter((t) => t.status !== "done").length)} باز</span>}>
      <div className="mb-3 grid grid-cols-4 gap-1 rounded-2xl bg-white/40 p-1 dark:bg-white/5">
        {TABS.map((x) => {
          const n = brain.tasks.filter((t) => t.status === x.s).length;
          return (
            <button key={x.s} onClick={() => setTab(x.s)} className={`relative rounded-xl px-1 py-1.5 text-[11px] font-bold transition sm:text-xs ${tab === x.s ? "text-white" : ""}`}>
              {tab === x.s && <motion.span layoutId="task-tab" className={`absolute inset-0 rounded-xl bg-gradient-to-l ${x.color}`} />}
              <span className="relative">{x.icon} {STATUS_LABEL[x.s]} {n ? faNum(n) : ""}</span>
            </button>
          );
        })}
      </div>
      <ul className="scroll-thin max-h-80 space-y-2 overflow-y-auto pl-1">
        <AnimatePresence initial={false}>{list.map((t) => <TaskRow key={t.id} t={t} />)}</AnimatePresence>
      </ul>
      {!list.length && <EmptyStateWrap kind={tab === "done" ? "heart" : "clock"} text={tab === "done" ? "هنوز کاری تمام نشده؛ به زودی جشن می‌گیریم 🎉" : "اینجا خالیه!"} />}
      <form onSubmit={add} className="mt-3 flex flex-wrap gap-2">
        <input className="input min-w-0 flex-1" placeholder="کار جدید..." value={title} onChange={(e) => setTitle(e.target.value)} />
        <AgentSelect value={agentId} onChange={setAgentId} />
        <button className="btn-primary btn-sm">+</button>
      </form>
    </Panel>
  );
}
