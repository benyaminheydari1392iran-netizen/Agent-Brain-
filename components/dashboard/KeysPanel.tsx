"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { useDash } from "./context";
import { Panel, Modal, CopyButton, EmptyStateWrap } from "./shared";
import { AgentFace } from "../characters";
import { introLetter, agentLinks } from "@/lib/letter";
import { AGENT_COLORS, timeAgo } from "@/lib/utils";
import { agentActivity } from "@/lib/derive";
import type { Agent } from "@/lib/types";

export function LetterModal({ agent, onClose }: { agent: Agent | null; onClose: () => void }) {
  const { brain, origin } = useDash();
  if (!agent) return null;
  const letter = introLetter(origin, agent, brain.rules);
  const l = agentLinks(origin, agent);
  return (
    <Modal open={!!agent} onClose={onClose} title={`نامه‌ی معرفی ${agent.name} ✉️`}>
      <p className="muted mb-2 text-xs">این متن را در چت یا تنظیمات ایجنت بچسبان. ایجنت با نام و کلیدش وارد سایت ایجنت می‌شود و جعبه‌ی «از اینجا شروع کن» را دنبال می‌کند.</p>
      <textarea readOnly className="input scroll-thin h-64 text-xs leading-6" value={letter} />
      <div className="mt-3 flex flex-wrap gap-2">
        <CopyButton text={letter} label="کپی نامه" className="!bg-violet-500 !text-white" />
        <CopyButton text={l.prompt} label="لینک پرامپت" />
        <CopyButton text={agent.key} label="فقط کلید" />
        <CopyButton text={l.site} label="آدرس سایت ایجنت" />
        <a className="btn-ghost btn-sm" href={l.site} target="_blank" rel="noreferrer">👀 سایت ایجنت</a>
      </div>
    </Modal>
  );
}

export function NewAgentModal({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated: (id: string) => void }) {
  const { brain, op } = useDash();
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [access, setAccess] = useState<"read" | "write">("write");
  const [color, setColor] = useState(AGENT_COLORS[brain.agents.length % AGENT_COLORS.length]);
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setBusy(true);
    const r = await op<{ id: string }>("agent.create", { name, role, access, color });
    setBusy(false);
    if (r?.id) {
      setName("");
      setRole("");
      onCreated(r.id);
    }
  };
  return (
    <Modal open={open} onClose={onClose} title="ایجنت جدید 🤖">
      <form onSubmit={submit} className="space-y-3">
        <div className="flex justify-center"><motion.div animate={{ rotate: [0, -8, 8, 0] }} transition={{ repeat: Infinity, duration: 2 }}><AgentFace color={color} size={72} /></motion.div></div>
        <input className="input" placeholder="نام ایجنت (مثلاً ChatGPT یا دستیار سفر)" value={name} onChange={(e) => setName(e.target.value)} required maxLength={40} />
        <input className="input" placeholder="نقش (اختیاری): مثلاً برنامه‌ریز سفر" value={role} onChange={(e) => setRole(e.target.value)} />
        <div className="grid grid-cols-2 gap-2">
          {(["write", "read"] as const).map((a) => (
            <button type="button" key={a} onClick={() => setAccess(a)} className={`rounded-2xl p-2 text-sm font-bold transition ${access === a ? "bg-violet-500 text-white" : "bg-white/50 dark:bg-white/10"}`}>
              {a === "write" ? "✍️ خواندن و نوشتن" : "👀 فقط خواندن"}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {AGENT_COLORS.map((c) => (
            <button type="button" key={c} onClick={() => setColor(c)} className={`h-8 w-8 rounded-full border-4 transition hover:scale-110 ${color === c ? "scale-110 border-white shadow-lg" : "border-transparent"}`} style={{ background: c }} aria-label={c} />
          ))}
        </div>
        <button className="btn-primary w-full !py-3" disabled={busy}>{busy ? "در حال ساخت..." : "بساز و کلید بده 🔑"}</button>
      </form>
    </Modal>
  );
}

export default function KeysPanel() {
  const { brain, op } = useDash();
  const [creating, setCreating] = useState(false);
  const [letterFor, setLetterFor] = useState<string | null>(null);
  const letterAgent = brain.agents.find((a) => a.id === letterFor) || null;

  return (
    <Panel title="تنظیمات: کلیدهای ایجنت" emoji="🔑" defaultOpenMobile actions={<button className="btn-primary btn-sm" onClick={() => setCreating(true)}>+ ایجنت</button>}>
      {brain.agents.length ? (
        <ul className="space-y-2">
          {brain.agents.map((a) => {
            const act = agentActivity(a);
            return (
              <li key={a.id} className={`glass-soft p-2.5 transition ${a.revoked ? "opacity-60 grayscale" : ""}`}>
                <div className="flex items-center gap-2">
                  <AgentFace color={a.color} size={34} grey={a.revoked} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-extrabold">{a.name}</p>
                    <p className="muted text-[11px]">
                      {a.access === "write" ? "✍️ خواندن/نوشتن" : "👀 فقط خواندن"} · {a.revoked ? "🔒 لغو شده" : act === "new" ? "⏳ منتظر اولین ورود" : `${timeAgo(a.lastSeen)} سر زد`}
                    </p>
                  </div>
                  <motion.button whileTap={{ scale: 0.85 }} className={`btn-sm btn ${a.revoked ? "bg-emerald-500 text-white" : "bg-rose-500 text-white"}`} onClick={() => op("agent.update", { id: a.id, revoked: !a.revoked })} title={a.revoked ? "فعال‌سازی دوباره" : "لغو کلید (حافظه می‌ماند)"}>
                    {a.revoked ? "↺ فعال" : "⛔ لغو"}
                  </motion.button>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <button className="btn-ghost btn-sm" onClick={() => setLetterFor(a.id)}>✉️ نامه‌ی معرفی</button>
                  <select className="input !w-auto !py-0.5 !text-xs" value={a.access} onChange={(e) => op("agent.update", { id: a.id, access: e.target.value })}>
                    <option value="write">خواندن/نوشتن</option>
                    <option value="read">فقط خواندن</option>
                  </select>
                  <button className="btn-ghost btn-sm" onClick={() => confirm("کلید جدید ساخته شود؟ کلید قبلی دیگر کار نمی‌کند.") && op("agent.rotateKey", { id: a.id })}>🔄 کلید نو</button>
                  <div className="flex items-center gap-1">
                    {AGENT_COLORS.slice(0, 6).map((c) => (
                      <button key={c} className={`h-4 w-4 rounded-full ${a.color === c ? "ring-2 ring-violet-600" : ""}`} style={{ background: c }} onClick={() => op("agent.update", { id: a.id, color: c })} aria-label={c} />
                    ))}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyStateWrap kind="key" text="هنوز ایجنتی نداری. برای هر ایجنت یک کلید جدا بساز.">
          <button className="btn-primary" onClick={() => setCreating(true)}>🤖 ساخت اولین ایجنت</button>
        </EmptyStateWrap>
      )}
      <NewAgentModal open={creating} onClose={() => setCreating(false)} onCreated={(id) => { setCreating(false); setLetterFor(id); }} />
      <LetterModal agent={letterAgent} onClose={() => setLetterFor(null)} />
    </Panel>
  );
}
