"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { useDash } from "./context";
import { Panel, Editable } from "../ui";
import { UserAvatar } from "../characters";
import { activeToday, badges } from "@/lib/derive";
import { faNum } from "@/lib/utils";
import type { AvatarConfig } from "@/lib/types";

const HAIR: { v: AvatarConfig["hair"]; l: string }[] = [
  { v: "short", l: "کوتاه" }, { v: "long", l: "بلند" }, { v: "curly", l: "فرفری" }, { v: "bun", l: "گوجه‌ای" }, { v: "bald", l: "کچل" },
];
const HAIR_COLORS = ["#3b2a20", "#000000", "#c68642", "#f4d03f", "#e8590c", "#9775fa"];
const SHIRTS = ["#7c5cff", "#ff6b9d", "#4dabf7", "#51cf66", "#ffa94d", "#343a40"];
const SKINS = ["#f6c9a0", "#e0ac69", "#c68642", "#8d5524", "#ffdbac"];
const GLASSES: { v: AvatarConfig["glasses"]; l: string }[] = [{ v: "none", l: "بدون" }, { v: "round", l: "گرد" }, { v: "square", l: "مربعی" }];

function Swatches({ list, value, onPick }: { list: string[]; value: string; onPick: (c: string) => void }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {list.map((c) => (
        <button key={c} onClick={() => onPick(c)} className={`h-6 w-6 rounded-full border-2 transition hover:scale-110 ${value === c ? "border-violet-600 scale-110" : "border-white"}`} style={{ background: c }} aria-label={c} />
      ))}
    </div>
  );
}

export default function ProfilePanel() {
  const { brain, op, username } = useDash();
  const p = brain.profile;
  const [custom, setCustom] = useState(false);
  const todo = brain.tasks.filter((t) => t.status === "todo" || t.status === "incomplete").length;
  const sweating = todo >= 5;
  const save = (patch: Record<string, unknown>) => op("profile.update", { profile: patch });
  const setAv = (patch: Partial<AvatarConfig>) => save({ avatar: { ...p.avatar, ...patch } });
  const active = activeToday(brain);

  return (
    <Panel title="پروفایل" emoji="🙂" defaultOpenMobile>
      <div className="flex gap-4">
        <motion.button whileHover={{ rotate: [0, -6, 6, 0] }} onClick={() => setCustom((c) => !c)} className="relative shrink-0 rounded-3xl bg-gradient-to-b from-violet-200/70 to-pink-200/70 p-1 dark:from-violet-500/20 dark:to-pink-500/20" title="شخصی‌سازی آواتار">
          <UserAvatar avatar={p.avatar} size={84} sweating={sweating} />
          <span className="absolute -bottom-1 -left-1 grid h-6 w-6 place-items-center rounded-full bg-white text-xs shadow">🎨</span>
        </motion.button>
        <div className="min-w-0 flex-1 space-y-1 text-sm">
          <div className="flex gap-2 text-lg font-extrabold">
            <Editable value={p.firstName} placeholder="نام" onSave={(v) => save({ firstName: v })} />
            <Editable value={p.lastName} placeholder="نام خانوادگی" onSave={(v) => save({ lastName: v })} />
          </div>
          <div className="muted text-xs ltr text-right">@{username}</div>
          <div className="flex items-center gap-1">🎂 سن: <Editable value={p.age} placeholder="—" onSave={(v) => save({ age: v.replace(/[^\d۰-۹]/g, "") })} /></div>
          <div className="flex items-center gap-1">💼 شغل: <Editable value={p.job} placeholder="—" onSave={(v) => save({ job: v })} /></div>
        </div>
      </div>

      {custom && (
        <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="glass-soft mt-3 space-y-2 p-3 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <b className="ml-1">مو:</b>
            {HAIR.map((h) => <button key={h.v} onClick={() => setAv({ hair: h.v })} className={`chip ${p.avatar.hair === h.v ? "!bg-violet-500 !text-white" : ""}`}>{h.l}</button>)}
          </div>
          <div className="flex items-center gap-2"><b>رنگ مو:</b><Swatches list={HAIR_COLORS} value={p.avatar.hairColor} onPick={(c) => setAv({ hairColor: c })} /></div>
          <div className="flex flex-wrap items-center gap-1.5">
            <b className="ml-1">عینک:</b>
            {GLASSES.map((g) => <button key={g.v} onClick={() => setAv({ glasses: g.v })} className={`chip ${p.avatar.glasses === g.v ? "!bg-violet-500 !text-white" : ""}`}>{g.l}</button>)}
          </div>
          <div className="flex items-center gap-2"><b>پیراهن:</b><Swatches list={SHIRTS} value={p.avatar.shirt} onPick={(c) => setAv({ shirt: c })} /></div>
          <div className="flex items-center gap-2"><b>پوست:</b><Swatches list={SKINS} value={p.avatar.skin} onPick={(c) => setAv({ skin: c })} /></div>
        </motion.div>
      )}

      <p className="mt-3 rounded-2xl bg-white/50 px-3 py-2 text-sm font-semibold dark:bg-white/5">
        {active ? `امروز ${faNum(active)} ایجنت فعال بودن ⚡` : "امروز هنوز هیچ ایجنتی سر نزده 😴"}
        {sweating && <span className="block text-xs text-orange-600 dark:text-orange-300">💦 {faNum(todo)} کار باز داری! یه نفسی بکش.</span>}
      </p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {badges(brain).map((b) => (
          <motion.span key={b.label} whileHover={{ scale: 1.1, rotate: -3 }} className="chip !bg-gradient-to-l !from-amber-200 !to-pink-200 !text-slate-800">{b.emoji} {b.label}</motion.span>
        ))}
        {!badges(brain).length && <span className="muted text-xs">نشان‌ها با رشد مغزت باز می‌شوند 🏅</span>}
      </div>
    </Panel>
  );
}
