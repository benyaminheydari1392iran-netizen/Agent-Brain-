"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { useDash } from "./context";
import { Panel, EmptyStateWrap, Editable } from "./shared";
import { ActorChip } from "./AgentPicker";

const CATS = [
  { c: "غذا", e: "🍲" }, { c: "موسیقی", e: "🎵" }, { c: "فیلم", e: "🎬" }, { c: "کتاب", e: "📚" },
  { c: "سبک کار", e: "🧑‍💻" }, { c: "سفر", e: "✈️" }, { c: "ورزش", e: "⚽" }, { c: "متفرقه", e: "✨" },
];
const emojiOf = (c: string) => CATS.find((x) => x.c === c)?.e || "✨";

export default function TastesPanel() {
  const { brain, op } = useDash();
  const [cat, setCat] = useState("غذا");
  const [text, setText] = useState("");
  const pending = brain.tastes.filter((t) => !t.accepted);
  const groups = Array.from(new Set(brain.tastes.map((t) => t.category)));
  return (
    <Panel title="علایق و سلیقه‌ها" emoji="🎨" badge={pending.length ? <span className="chip !bg-violet-500 !text-white">{pending.length} پیشنهاد</span> : undefined}>
      {brain.tastes.length ? (
        <div className="scroll-thin max-h-72 space-y-3 overflow-y-auto pl-1">
          {groups.map((g) => (
            <div key={g}>
              <p className="mb-1 text-xs font-extrabold">{emojiOf(g)} {g}</p>
              <div className="flex flex-wrap gap-1.5">
                {brain.tastes.filter((t) => t.category === g).map((t) => (
                  <motion.div layout key={t.id} className={`glass-soft flex items-center gap-1 px-2 py-1 text-xs ${t.accepted ? "" : "border-dashed !border-violet-400"}`}>
                    <Editable value={t.text} onSave={(v) => op("taste.update", { id: t.id, text: v })} />
                    {t.by !== "user" && <ActorChip by={t.by} showName={false} />}
                    {!t.accepted && <button title="تأیید" className="text-emerald-600" onClick={() => op("taste.update", { id: t.id, accepted: true })}>✔</button>}
                    <button title="حذف" className="muted hover:text-rose-500" onClick={() => op("taste.delete", { id: t.id })}>✕</button>
                  </motion.div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyStateWrap kind="heart" text="از چی خوشت میاد؟ قورمه‌سبزی؟ جاز؟ کار صبح زود؟ بنویس تا ایجنت‌ها بدانند." />
      )}
      <form
        className="mt-3 flex flex-wrap gap-2"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!text.trim()) return;
          await op("taste.create", { category: cat, text });
          setText("");
        }}
      >
        <select className="input !w-auto !py-1" value={cat} onChange={(e) => setCat(e.target.value)}>
          {CATS.map((c) => <option key={c.c} value={c.c}>{c.e} {c.c}</option>)}
        </select>
        <input className="input min-w-0 flex-1" placeholder="مثلاً: قهوه‌ی تلخ بدون شکر" value={text} onChange={(e) => setText(e.target.value)} />
        <button className="btn-primary btn-sm">+</button>
      </form>
    </Panel>
  );
}
