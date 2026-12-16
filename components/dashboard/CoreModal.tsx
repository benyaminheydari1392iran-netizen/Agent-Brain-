"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { useDash } from "./context";
import { Modal } from "./shared";
import { ActorChip } from "./AgentPicker";
import { conflicts, sharedCore } from "@/lib/derive";

export default function CoreModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { brain, op } = useDash();
  const [text, setText] = useState("");
  const [aboutUser, setAboutUser] = useState(true);
  const [key, setKey] = useState("");
  const core = sharedCore(brain.memories);
  const conf = conflicts(brain.memories);
  return (
    <Modal open={open} onClose={onClose} title="🌟 هسته‌ی طلایی مغز">
      {conf.length > 0 && (
        <section className="mb-4">
          <h4 className="mb-2 font-extrabold text-rose-500">⚡ تعارض‌ها: کدام درست است؟</h4>
          {conf.map((c) => (
            <div key={c.key} className="mb-2 rounded-2xl border-2 border-rose-300 bg-rose-50/70 p-2 dark:bg-rose-500/10">
              <p className="mb-1 text-xs font-bold">موضوع: {c.key}</p>
              <div className="space-y-1">
                {c.memories.map((m) => (
                  <motion.button whileHover={{ scale: 1.02 }} key={m.id} onClick={() => op("memory.resolve", { keepId: m.id })} className="flex w-full items-center gap-2 rounded-xl bg-white/80 p-2 text-right text-sm dark:bg-white/10">
                    <span className="flex-1">«{m.text}»</span>
                    <ActorChip by={m.by} />
                    <span className="chip !bg-emerald-500 !text-white">این درسته</span>
                  </motion.button>
                ))}
              </div>
            </div>
          ))}
        </section>
      )}
      <section>
        <h4 className="mb-2 font-extrabold">واقعیت‌های مشترک</h4>
        <p className="muted mb-2 text-xs">چیزهایی که ۲ ایجنت یا بیشتر ثبت کرده‌اند، یا علامت مشترک (★) خورده‌اند.</p>
        {core.length ? (
          <ul className="space-y-1">
            {core.map((f) => (
              <li key={f.ids[0]} className="glass-soft flex flex-wrap items-center gap-1 p-2 text-sm">
                <span className="flex-1">✨ {f.text}</span>
                {f.by.map((b) => <ActorChip key={b} by={b} showName={false} />)}
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted text-sm">هسته هنوز خالیه.</p>
        )}
      </section>
      <form
        className="glass-soft mt-4 space-y-2 p-3"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!text.trim()) return;
          await op("memory.create", { text, aboutUser, key, shared: true });
          setText("");
          setKey("");
        }}
      >
        <p className="text-xs font-bold">افزودن یک واقعیت مشترک از طرف خودت</p>
        <input className="input" placeholder="مثلاً: من گیاه‌خوارم" value={text} onChange={(e) => setText(e.target.value)} />
        <div className="flex items-center gap-2 text-xs">
          <label className="flex items-center gap-1"><input type="checkbox" checked={aboutUser} onChange={(e) => setAboutUser(e.target.checked)} /> درباره‌ی من</label>
          <input className="input !py-1" placeholder="کلید (اختیاری) مثل diet" value={key} onChange={(e) => setKey(e.target.value)} />
          <button className="btn-primary btn-sm">+</button>
        </div>
      </form>
    </Modal>
  );
}
