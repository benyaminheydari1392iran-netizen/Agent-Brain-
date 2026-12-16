"use client";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useDash } from "./context";
import { Panel, EmptyStateWrap } from "./shared";
import { ActorChip } from "./AgentPicker";
import { actorColor } from "@/lib/derive";
import { isoDay, jDayNum, jFull, jMonthDays, jMonthTitle, satIndex, todayUTC, WEEKDAYS } from "@/lib/jalali";
import { faNum } from "@/lib/utils";

export default function CalendarPanel() {
  const { brain, op } = useDash();
  const [anchor, setAnchor] = useState(() => todayUTC());
  const [selected, setSelected] = useState(() => isoDay(todayUTC()));
  const [title, setTitle] = useState("");
  const [time, setTime] = useState("");
  const days = useMemo(() => jMonthDays(anchor), [anchor]);
  const today = isoDay(todayUTC());
  const byDay = useMemo(() => {
    const m: Record<string, typeof brain.events> = {};
    brain.events.forEach((e) => (m[e.date] ||= []).push(e));
    return m;
  }, [brain.events]);
  const lead = satIndex(days[0]);
  const dayEvents = (byDay[selected] || []).slice().sort((a, b) => (a.time || "").localeCompare(b.time || ""));
  const shift = (dir: 1 | -1) => {
    const edge = dir === 1 ? days[days.length - 1] : days[0];
    setAnchor(new Date(edge.getTime() + dir * 864e5));
  };

  return (
    <Panel title="تقویم" emoji="📅">
      <div className="mb-2 flex items-center justify-between">
        <button className="btn-ghost btn-sm" onClick={() => shift(-1)}>→</button>
        <motion.b key={jMonthTitle(days[0])} initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}>{jMonthTitle(days[0])}</motion.b>
        <button className="btn-ghost btn-sm" onClick={() => shift(1)}>←</button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs">
        {WEEKDAYS.map((w) => <div key={w} className="muted py-1 font-bold">{w}</div>)}
        {Array.from({ length: lead }, (_, i) => <div key={"x" + i} />)}
        {days.map((d) => {
          const iso = isoDay(d);
          const evs = byDay[iso] || [];
          const isSel = iso === selected;
          return (
            <button
              key={iso}
              onClick={() => setSelected(iso)}
              className={`relative flex h-11 flex-col items-center justify-start rounded-xl p-0.5 transition hover:bg-white/60 dark:hover:bg-white/10 ${isSel ? "bg-violet-500 !text-white shadow-lg" : iso === today ? "bg-amber-300/50" : "bg-white/25 dark:bg-white/5"}`}
            >
              <span className="text-[13px] font-bold">{jDayNum(d)}</span>
              <span className="flex flex-wrap justify-center gap-0.5">
                {evs.slice(0, 4).map((e) => <span key={e.id} className="h-1.5 w-1.5 rounded-full ring-1 ring-white" style={{ background: actorColor(brain, e.by) }} />)}
              </span>
            </button>
          );
        })}
      </div>
      <div className="mt-3">
        <p className="mb-1 text-sm font-bold">{jFull(selected)}</p>
        {dayEvents.length ? (
          <ul className="space-y-1">
            {dayEvents.map((e) => (
              <li key={e.id} className="glass-soft flex items-center gap-2 p-2 text-xs" style={{ borderRight: `4px solid ${actorColor(brain, e.by)}` }}>
                <span className="font-bold ltr">{e.time ? faNum(e.time) : "—"}</span>
                <span className="flex-1">{e.title}</span>
                <ActorChip by={e.by} showName={false} />
                <button className="muted hover:text-rose-500" onClick={() => op("event.delete", { id: e.id })}>✕</button>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyStateWrap kind="calendar" text="این روز خالیه." />
        )}
        <form
          className="mt-2 flex gap-2"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!title.trim()) return;
            await op("event.create", { title, date: selected, time });
            setTitle("");
            setTime("");
          }}
        >
          <input className="input min-w-0 flex-1" placeholder="رویداد جدید..." value={title} onChange={(e) => setTitle(e.target.value)} />
          <input type="time" className="input !w-28" value={time} onChange={(e) => setTime(e.target.value)} />
          <button className="btn-primary btn-sm">+</button>
        </form>
      </div>
    </Panel>
  );
}
