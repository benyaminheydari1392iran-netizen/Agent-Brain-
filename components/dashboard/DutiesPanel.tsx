"use client";
import { useState } from "react";
import { useDash } from "./context";
import { Panel, EmptyStateWrap, Editable } from "./shared";
import { ActorChip, AgentSelect } from "./AgentPicker";

export function DutyList({ agentId }: { agentId?: string }) {
  const { brain, op } = useDash();
  const list = brain.duties.filter((d) => !agentId || d.agentId === agentId || d.agentId === "all");
  if (!list.length) return <EmptyStateWrap kind="clock" text="هنوز وظیفه یا اتوماسیونی تعریف نشده." />;
  return (
    <ul className="space-y-2">
      {list.map((d) => (
        <li key={d.id} className="glass-soft p-2.5 text-xs">
          <div className="flex items-center gap-1">
            <Editable className="flex-1 text-sm font-bold" value={d.title} onSave={(v) => op("duty.update", { id: d.id, title: v })} />
            <button className="muted hover:text-rose-500" onClick={() => confirm("حذف شود؟") && op("duty.delete", { id: d.id })}>✕</button>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-1">
            <ActorChip by={d.agentId} />
            <span className="chip">⏰ <Editable value={d.schedule || ""} placeholder="زمان‌بندی" onSave={(v) => op("duty.update", { id: d.id, schedule: v })} /></span>
          </div>
          <div className="mt-1"><Editable multiline value={d.description || ""} placeholder="توضیح..." onSave={(v) => op("duty.update", { id: d.id, description: v })} /></div>
        </li>
      ))}
    </ul>
  );
}

export default function DutiesPanel() {
  const { brain, op } = useDash();
  const [f, setF] = useState({ agentId: "", title: "", schedule: "", description: "" });
  return (
    <Panel title="وظایف و اتوماسیون‌ها" emoji="⚙️">
      <p className="muted mb-2 text-xs">نقش و کارهای تکراری هر ایجنت را تعیین کن؛ روی صفحه‌ی خودش نمایش داده می‌شود.</p>
      <div className="scroll-thin max-h-72 overflow-y-auto pl-1"><DutyList /></div>
      {brain.agents.length > 0 ? (
        <form
          className="glass-soft mt-3 space-y-2 p-2.5"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!f.title.trim() || !f.agentId) return;
            await op("duty.create", f);
            setF({ ...f, title: "", schedule: "", description: "" });
          }}
        >
          <div className="flex flex-wrap gap-2">
            <AgentSelect value={f.agentId} onChange={(v) => setF({ ...f, agentId: v })} allowUser={false} allowAll />
            <input className="input min-w-0 flex-1" placeholder="عنوان وظیفه" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />
          </div>
          <input className="input" placeholder="زمان‌بندی، مثلاً «هر روز ۹ صبح»" value={f.schedule} onChange={(e) => setF({ ...f, schedule: e.target.value })} />
          <textarea className="input" rows={2} placeholder="توضیح: دقیقاً چه کار کند؟" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} />
          <button className="btn-primary btn-sm" disabled={!f.agentId}>+ افزودن وظیفه</button>
        </form>
      ) : (
        <p className="muted mt-2 text-xs">اول یک ایجنت بساز.</p>
      )}
    </Panel>
  );
}
