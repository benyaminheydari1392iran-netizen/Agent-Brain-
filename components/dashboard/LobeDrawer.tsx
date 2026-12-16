"use client";
import { useState } from "react";
import { useDash } from "./context";
import { Drawer, Editable, EmptyStateWrap } from "./shared";
import { RobotCharacter } from "../characters";
import { ActorChip } from "./AgentPicker";
import { DutyList } from "./DutiesPanel";
import type { Memory } from "@/lib/types";
import { STATUS_LABEL, timeAgo } from "@/lib/utils";

function MemoryItem({ m }: { m: Memory }) {
  const { op } = useDash();
  return (
    <li className={`glass-soft flex items-start gap-1 p-2 text-xs ${m.rejected ? "line-through opacity-50" : ""}`}>
      <div className="flex-1">
        {m.key && <span className="chip ml-1 !bg-sky-500/15">{m.key}</span>}
        <Editable value={m.text} onSave={(v) => op("memory.update", { id: m.id, text: v })} />
        {m.shared && <span className="mr-1">🌟</span>}
      </div>
      <button title="مشترک/غیرمشترک" onClick={() => op("memory.update", { id: m.id, shared: !m.shared })}>{m.shared ? "★" : "☆"}</button>
      <button className="muted hover:text-rose-500" onClick={() => op("memory.delete", { id: m.id })}>✕</button>
    </li>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-4">
      <h4 className="mb-1.5 text-sm font-extrabold">{title}</h4>
      {children}
    </section>
  );
}

export default function LobeDrawer({ agentId, onClose }: { agentId: string | null; onClose: () => void }) {
  const { brain, op, agent } = useDash();
  const a = agent(agentId || undefined);
  const [mail, setMail] = useState("");
  return (
    <Drawer open={!!a} onClose={onClose}>
      {a && (
        <div>
          <div className="flex items-center gap-3 pl-8">
            <div className="group"><RobotCharacter className="h-24 w-24" color={a.revoked ? "#adb5bd" : a.color} /></div>
            <div className="min-w-0">
              <h3 className="text-xl font-black" style={{ color: a.color }}>{a.name}</h3>
              <p className="text-xs">🎭 <Editable value={a.role} placeholder="نقش را بنویس" onSave={(v) => op("agent.update", { id: a.id, role: v })} /></p>
              <p className="muted text-xs">{a.lastSeen ? `${timeAgo(a.lastSeen)} سر زد` : "هنوز سر نزده"}{a.revoked ? " · 🔒 کلید لغو شده (حافظه محفوظ است)" : ""}</p>
              <input type="color" value={a.color} onChange={(e) => op("agent.update", { id: a.id, color: e.target.value })} className="mt-1 h-6 w-10 cursor-pointer rounded" title="رنگ لوب" />
            </div>
          </div>

          {(() => {
            const facts = brain.memories.filter((m) => m.by === a.id && m.aboutUser);
            const mems = brain.memories.filter((m) => m.by === a.id && !m.aboutUser);
            const tasks = brain.tasks.filter((t) => t.agentId === a.id);
            const box = brain.mails.filter((m) => m.to === a.id || m.from === a.id || m.to === "all");
            return (
              <>
                <Section title="🧩 آنچه درباره‌ی تو می‌داند">
                  {facts.length ? <ul className="space-y-1">{facts.map((m) => <MemoryItem key={m.id} m={m} />)}</ul> : <p className="muted text-xs">هنوز چیزی نمی‌داند.</p>}
                </Section>
                <Section title="💭 خاطره‌ها">
                  {mems.length ? <ul className="scroll-thin max-h-60 space-y-1 overflow-y-auto">{mems.map((m) => <MemoryItem key={m.id} m={m} />)}</ul> : <EmptyStateWrap kind="brain" text="حافظه‌اش هنوز خالیه." />}
                </Section>
                <Section title="✅ کارهایش">
                  {tasks.length ? (
                    <ul className="space-y-1 text-xs">{tasks.map((t) => <li key={t.id} className="glass-soft p-2"><b>{STATUS_LABEL[t.status]}</b> · {t.title}</li>)}</ul>
                  ) : <p className="muted text-xs">کاری به عهده‌اش نیست.</p>}
                </Section>
                <Section title="⚙️ وظایف و اتوماسیون‌ها"><DutyList agentId={a.id} /></Section>
                <Section title="📬 صندوق نامه">
                  {box.length ? (
                    <ul className="space-y-1 text-xs">
                      {box.slice(0, 30).map((m) => (
                        <li key={m.id} className="glass-soft p-2"><ActorChip by={m.from} showName /> ← <ActorChip by={m.to} /> <span className="muted">{timeAgo(m.createdAt)}</span><p className="mt-1">{m.text}</p></li>
                      ))}
                    </ul>
                  ) : <p className="muted text-xs">نامه‌ای نیست.</p>}
                  <form className="mt-2 flex gap-2" onSubmit={async (e) => { e.preventDefault(); if (!mail.trim()) return; await op("mail.send", { to: a.id, text: mail }); setMail(""); }}>
                    <input className="input" placeholder={`نامه به ${a.name}...`} value={mail} onChange={(e) => setMail(e.target.value)} />
                    <button className="btn-primary btn-sm">✉️</button>
                  </form>
                </Section>
              </>
            );
          })()}
        </div>
      )}
    </Drawer>
  );
}
