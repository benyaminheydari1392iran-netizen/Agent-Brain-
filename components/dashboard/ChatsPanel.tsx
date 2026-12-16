"use client";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useDash } from "./context";
import { Panel, EmptyStateWrap } from "./shared";
import { ActorChip } from "./AgentPicker";
import { actorColor, actorName } from "@/lib/derive";
import { faDate } from "@/lib/utils";

export default function ChatsPanel() {
  const { brain, op } = useDash();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const list = useMemo(() => {
    const k = q.trim().toLowerCase();
    if (!k) return brain.chats;
    return brain.chats.filter((c) => [c.title, c.summary, c.details, c.tags.join(" "), actorName(brain, c.by)].join(" ").toLowerCase().includes(k.replace(/^#/, "")));
  }, [q, brain]);
  const byId = (id?: string) => brain.chats.find((c) => c.id === id);

  return (
    <Panel title="مباحث" emoji="💬">
      <input className="input mb-3" placeholder="🔎 جستجو در گفتگوها، برچسب‌ها و ایجنت‌ها..." value={q} onChange={(e) => setQ(e.target.value)} />
      {list.length ? (
        <ul className="scroll-thin max-h-96 space-y-2 overflow-y-auto pl-1">
          {list.map((c) => {
            const parent = byId(c.relatedId);
            const children = brain.chats.filter((x) => x.relatedId === c.id);
            return (
              <motion.li layout key={c.id} className="glass-soft overflow-hidden" style={{ borderRight: `5px solid ${actorColor(brain, c.by)}` }}>
                <button className="w-full p-2.5 text-right" onClick={() => setOpen(open === c.id ? null : c.id)}>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{c.mood || "💭"}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-extrabold">{c.title}</p>
                      <p className="muted truncate text-xs">{c.summary}</p>
                    </div>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-1">
                    <ActorChip by={c.by} />
                    <span className="muted text-[11px]">{faDate(c.createdAt)}</span>
                    {c.tags.map((t) => (
                      <span key={t} onClick={(e) => { e.stopPropagation(); setQ("#" + t); }} className="chip cursor-pointer !bg-sky-500/15">#{t}</span>
                    ))}
                  </div>
                  {(parent || children.length > 0) && (
                    <div className="mt-1 space-y-0.5 text-[11px]">
                      {parent && <p>↩️ ادامه‌ی «{parent.title}» با {actorName(brain, parent.by)}</p>}
                      {children.map((ch) => <p key={ch.id}>↪️ ادامه پیدا کرد با {actorName(brain, ch.by)}: «{ch.title}»</p>)}
                    </div>
                  )}
                </button>
                {open === c.id && (
                  <div className="space-y-2 border-t border-white/40 p-2.5 text-xs">
                    <p className="whitespace-pre-wrap leading-6">{c.details || "جزئیاتی ثبت نشده."}</p>
                    <button className="btn-ghost btn-sm !text-rose-500" onClick={() => confirm("این گفتگو حذف شود؟") && op("chat.delete", { id: c.id })}>🗑 حذف</button>
                  </div>
                )}
              </motion.li>
            );
          })}
        </ul>
      ) : (
        <EmptyStateWrap kind="bubbles" text={q ? "چیزی پیدا نشد." : "هنوز گفتگویی خلاصه نشده. ایجنت‌ها آخر هر چت اینجا خلاصه می‌نویسند."} />
      )}
    </Panel>
  );
}
