"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { useDash } from "./context";
import { Panel, EmptyStateWrap } from "./shared";
import { ActorChip, AgentSelect } from "./AgentPicker";
import { timeAgo } from "@/lib/utils";

export default function MailPanel() {
  const { brain, op } = useDash();
  const [to, setTo] = useState("");
  const [text, setText] = useState("");
  return (
    <Panel title="صندوق نامه‌ها" emoji="📬" badge={brain.mails.length ? <motion.span animate={{ rotate: [0, -12, 12, 0] }} transition={{ repeat: Infinity, duration: 2 }}>✉️</motion.span> : undefined}>
      {brain.mails.length ? (
        <ul className="scroll-thin max-h-64 space-y-2 overflow-y-auto pl-1">
          {brain.mails.slice(0, 60).map((m) => (
            <li key={m.id} className="glass-soft p-2 text-xs">
              <div className="mb-1 flex flex-wrap items-center gap-1">
                <ActorChip by={m.from} /> <span>←</span> <ActorChip by={m.to} />
                <span className="muted mr-auto">{timeAgo(m.createdAt)}</span>
                <button onClick={() => op("mail.delete", { id: m.id })} className="muted hover:text-rose-500">✕</button>
              </div>
              <p className="whitespace-pre-wrap leading-6">{m.text}</p>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyStateWrap kind="mail" text="صندوق خالیه. ایجنت‌ها با type=mail برای هم نامه می‌گذارند." />
      )}
      {brain.agents.length > 0 && (
        <form
          className="mt-3 flex flex-wrap gap-2"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!to || !text.trim()) return;
            await op("mail.send", { to, text });
            setText("");
          }}
        >
          <AgentSelect value={to} onChange={setTo} allowUser={false} allowAll />
          <input className="input min-w-0 flex-1" placeholder="نامه به ایجنت..." value={text} onChange={(e) => setText(e.target.value)} />
          <button className="btn-primary btn-sm" disabled={!to}>✉️</button>
        </form>
      )}
    </Panel>
  );
}
