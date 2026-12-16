"use client";
import { useDash } from "./context";
import { AgentFace } from "../characters";
import { actorName } from "@/lib/derive";

export function AgentSelect({ value, onChange, allowUser = true, allowAll = false, className = "" }: { value?: string; onChange: (v: string) => void; allowUser?: boolean; allowAll?: boolean; className?: string }) {
  const { brain } = useDash();
  return (
    <select className={`input !w-auto !py-1 ${className}`} value={value || ""} onChange={(e) => onChange(e.target.value)}>
      {allowUser ? <option value="">کاربر (خودم)</option> : <option value="" disabled>انتخاب ایجنت...</option>}
      {allowAll && <option value="all">همه‌ی ایجنت‌ها</option>}
      {brain.agents.map((a) => (
        <option key={a.id} value={a.id}>{a.name}{a.revoked ? " (لغوشده)" : ""}</option>
      ))}
    </select>
  );
}

/** Small actor chip: robot face in the agent color, or a star for the user. Hover highlights the lobe. */
export function ActorChip({ by, showName = true }: { by: string; showName?: boolean }) {
  const { brain, setHighlight, agent } = useDash();
  const a = agent(by);
  return (
    <span className="chip" onMouseEnter={() => a && setHighlight(a.id)} onMouseLeave={() => setHighlight(null)} style={a ? { boxShadow: `inset 0 0 0 1.5px ${a.color}` } : undefined}>
      {a ? <AgentFace color={a.color} size={16} grey={a.revoked} /> : <span>{by === "user" ? "⭐" : "👥"}</span>}
      {showName && <span>{actorName(brain, by)}</span>}
    </span>
  );
}
