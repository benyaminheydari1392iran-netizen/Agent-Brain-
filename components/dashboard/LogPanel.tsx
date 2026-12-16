"use client";
import { useState } from "react";
import { useDash } from "./context";
import { Panel, EmptyStateWrap } from "./shared";
import { AgentFace } from "../characters";
import { faDate, timeAgo } from "@/lib/utils";

const ICON = { join: "🎉", read: "👀", write: "✍️", denied: "⛔" } as const;

export default function LogPanel() {
  const { brain, op, agent } = useDash();
  const [filter, setFilter] = useState("");
  const list = brain.log.filter((l) => !filter || l.agentId === filter).slice(0, 150);
  return (
    <Panel title="دفتر ورود" emoji="📒" actions={brain.log.length ? <button className="btn-ghost btn-sm" onClick={() => confirm("کل دفتر پاک شود؟") && op("log.clear")}>پاک‌سازی</button> : undefined}>
      <select className="input mb-2 !py-1" value={filter} onChange={(e) => setFilter(e.target.value)}>
        <option value="">همه‌ی ایجنت‌ها</option>
        {brain.agents.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
      </select>
      {list.length ? (
        <ul className="scroll-thin max-h-72 space-y-1 overflow-y-auto pl-1 text-xs">
          {list.map((l) => {
            const a = agent(l.agentId);
            return (
              <li key={l.id} className="flex items-start gap-2 rounded-xl bg-white/30 p-1.5 dark:bg-white/5" title={faDate(l.at)}>
                <AgentFace color={a?.color || "#adb5bd"} size={20} grey={a?.revoked} />
                <div className="min-w-0 flex-1">
                  <b>{l.agentName}</b> {ICON[l.action]} <span className="break-words">{l.detail.replace(/ id:\S+$/, "")}</span>
                </div>
                <span className="muted shrink-0">{timeAgo(l.at)}</span>
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyStateWrap kind="scroll" text="هنوز کسی وارد نشده." />
      )}
    </Panel>
  );
}
