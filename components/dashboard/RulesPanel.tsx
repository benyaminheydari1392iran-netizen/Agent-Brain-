"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { useDash } from "./context";
import { Panel, EmptyStateWrap, Editable } from "./shared";
import { ActorChip } from "./AgentPicker";
import { faNum } from "@/lib/utils";

export default function RulesPanel() {
  const { brain, op } = useDash();
  const [text, setText] = useState("");
  const approved = brain.rules.filter((r) => r.approved);
  const pending = brain.rules.filter((r) => !r.approved);
  return (
    <Panel title="قوانین و نکات" emoji="📜" badge={pending.length ? <span className="chip !bg-amber-500 !text-white">{faNum(pending.length)} منتظر تأیید</span> : undefined}>
      <p className="muted mb-2 text-xs">قانون‌های تأییدشده بالای صفحه‌ی همه‌ی ایجنت‌ها و در نامه‌ی معرفی می‌آیند تا اول از همه خوانده شوند.</p>
      {pending.map((r) => (
        <motion.div layout key={r.id} className="mb-2 rounded-2xl border-2 border-dashed border-amber-400 bg-amber-100/60 p-2 text-sm dark:bg-amber-500/10">
          <p>{r.text}</p>
          <div className="mt-1 flex items-center gap-1">
            <ActorChip by={r.by} /> <span className="muted text-xs">پیشنهاد داده</span>
            <button className="btn-primary btn-sm mr-auto" onClick={() => op("rule.update", { id: r.id, approved: true })}>✔ تأیید</button>
            <button className="btn-ghost btn-sm" onClick={() => op("rule.delete", { id: r.id })}>✕ رد</button>
          </div>
        </motion.div>
      ))}
      {approved.length ? (
        <ol className="space-y-1.5">
          {approved.map((r, i) => (
            <motion.li layout key={r.id} className="glass-soft flex items-start gap-2 p-2 text-sm">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-amber-400 text-xs font-black text-white">{faNum(i + 1)}</span>
              <Editable className="flex-1" value={r.text} onSave={(v) => op("rule.update", { id: r.id, text: v })} />
              {r.by !== "user" && <ActorChip by={r.by} showName={false} />}
              <button className="muted hover:text-rose-500" onClick={() => confirm("قانون حذف شود؟") && op("rule.delete", { id: r.id })}>✕</button>
            </motion.li>
          ))}
        </ol>
      ) : (
        !pending.length && <EmptyStateWrap kind="scroll" text="هنوز قانونی نداری. مثلاً: «همیشه فارسی و کوتاه جواب بده»" />
      )}
      <form
        className="mt-3 flex gap-2"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!text.trim()) return;
          await op("rule.create", { text });
          setText("");
        }}
      >
        <input className="input" placeholder="قانون یا نکته‌ی جدید..." value={text} onChange={(e) => setText(e.target.value)} />
        <button className="btn-primary btn-sm">+</button>
      </form>
    </Panel>
  );
}
