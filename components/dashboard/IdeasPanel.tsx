"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { useDash } from "./context";
import { Panel, EmptyStateWrap } from "./shared";
import { ActorChip } from "./AgentPicker";
import type { Idea } from "@/lib/types";
import { actorName } from "@/lib/derive";
import { faNum } from "@/lib/utils";

const BLOOM = 3;

/** A seed that sprouts one leaf per contribution and blooms at 3 leaves. */
function Plant({ leaves }: { leaves: number }) {
  const bloomed = leaves >= BLOOM;
  const shown = Math.min(leaves, 6);
  return (
    <svg viewBox="0 0 60 60" width="46" height="46" className="shrink-0">
      <path d="M18 46 h24 l-3 12 h-18z" fill="#e8590c" />
      <rect x="16" y="43" width="28" height="5" rx="2" fill="#fd7e14" />
      {leaves === 0 ? (
        <ellipse cx="30" cy="42" rx="5" ry="3.5" fill="#8d5524" />
      ) : (
        <motion.path d={`M30 43 V${30 - shown * 2}`} stroke="#2f9e44" strokeWidth="2.5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} />
      )}
      {Array.from({ length: shown }, (_, i) => {
        const y = 40 - i * 4;
        const left = i % 2 === 0;
        return (
          <motion.ellipse key={i} cx={left ? 25 : 35} cy={y} rx="5" ry="2.6" fill="#51cf66" transform={`rotate(${left ? -30 : 30} ${left ? 25 : 35} ${y})`} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * 0.08 }} />
        );
      })}
      {bloomed && (
        <motion.g initial={{ scale: 0 }} animate={{ scale: 1, rotate: [0, 10, -10, 0] }} transition={{ rotate: { repeat: Infinity, duration: 4 } }} style={{ transformOrigin: `30px ${26 - shown * 2}px` }}>
          {[0, 72, 144, 216, 288].map((a) => (
            <circle key={a} cx={30 + 5 * Math.cos((a * Math.PI) / 180)} cy={26 - shown * 2 + 5 * Math.sin((a * Math.PI) / 180)} r="4" fill="#ff8cc6" />
          ))}
          <circle cx="30" cy={26 - shown * 2} r="3" fill="#ffd43b" />
        </motion.g>
      )}
    </svg>
  );
}

function IdeaCard({ idea }: { idea: Idea }) {
  const { brain, op } = useDash();
  const [leaf, setLeaf] = useState("");
  const [open, setOpen] = useState(false);
  const bloomed = idea.leaves.length >= BLOOM;
  return (
    <li className="glass-soft p-2.5">
      <div className="flex gap-2">
        <Plant leaves={idea.leaves.length} />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold">{idea.text}</p>
          <div className="mt-1 flex flex-wrap items-center gap-1">
            {idea.by !== "user" && <span className="chip !bg-violet-500/15">🤖 پیشنهاد {actorName(brain, idea.by)}</span>}
            <span className="muted text-[11px]">{faNum(idea.leaves.length)} برگ</span>
            {idea.status === "tasked" && <span className="chip !bg-emerald-500/20">✔ تبدیل به کار شد</span>}
          </div>
        </div>
      </div>
      {idea.status === "suggested" ? (
        <div className="mt-2 flex gap-2">
          <button className="btn-primary btn-sm" onClick={() => op("idea.accept", { id: idea.id })}>👍 قبول</button>
          <button className="btn-ghost btn-sm" onClick={() => op("idea.reject", { id: idea.id })}>👎 رد</button>
        </div>
      ) : (
        <div className="mt-2 flex flex-wrap gap-1.5">
          <button className="btn-ghost btn-sm" onClick={() => setOpen((o) => !o)}>🍃 برگ‌ها</button>
          {bloomed && idea.status !== "tasked" && (
            <motion.button whileHover={{ scale: 1.06 }} className="btn-primary btn-sm" onClick={() => op("idea.toTask", { id: idea.id })}>🌸 بکنش کار</motion.button>
          )}
          <button className="btn-ghost btn-sm !text-rose-500" onClick={() => confirm("ایده حذف شود؟") && op("idea.delete", { id: idea.id })}>🗑</button>
        </div>
      )}
      {open && (
        <div className="mt-2 space-y-1 text-xs">
          {idea.leaves.map((l) => (
            <p key={l.id} className="flex items-start gap-1">🍃 <span className="flex-1">{l.text}</span> <ActorChip by={l.by} showName={false} /></p>
          ))}
          <form
            className="flex gap-1"
            onSubmit={async (e) => {
              e.preventDefault();
              if (!leaf.trim()) return;
              await op("idea.leaf", { id: idea.id, text: leaf });
              setLeaf("");
            }}
          >
            <input className="input !py-1" placeholder="یک برگ تازه..." value={leaf} onChange={(e) => setLeaf(e.target.value)} />
            <button className="btn-ghost btn-sm">+</button>
          </form>
        </div>
      )}
    </li>
  );
}

export default function IdeasPanel() {
  const { brain, op } = useDash();
  const [text, setText] = useState("");
  const ideas = brain.ideas.filter((i) => i.status !== "rejected");
  return (
    <Panel title="ایده‌ها" emoji="💡" badge={ideas.some((i) => i.status === "suggested") ? <span className="chip !bg-violet-500 !text-white">پیشنهاد تازه</span> : undefined}>
      {ideas.length ? (
        <ul className="scroll-thin max-h-72 space-y-2 overflow-y-auto pl-1">{ideas.map((i) => <IdeaCard key={i.id} idea={i} />)}</ul>
      ) : (
        <EmptyStateWrap kind="lamp" text="چراغ ایده‌ها خوابش برده... یک دانه بکار تا بیدار شه!" />
      )}
      <form
        className="mt-3 flex gap-2"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!text.trim()) return;
          await op("idea.create", { text });
          setText("");
        }}
      >
        <input className="input" placeholder="یک دانه‌ی ایده..." value={text} onChange={(e) => setText(e.target.value)} />
        <button className="btn-primary btn-sm">🌱</button>
      </form>
    </Panel>
  );
}
