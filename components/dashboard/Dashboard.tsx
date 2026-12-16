"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import type { Brain as BrainData } from "@/lib/types";
import { Ctx, DashCtx } from "./context";
import Brain from "../Brain";
import ThemeToggle from "../ThemeToggle";
import { AgentFace, Cartoon } from "../characters";
import ProfilePanel from "./ProfilePanel";
import TasksPanel from "./TasksPanel";
import IdeasPanel from "./IdeasPanel";
import ChatsPanel from "./ChatsPanel";
import MailPanel from "./MailPanel";
import ArchivePanel from "./ArchivePanel";
import CalendarPanel from "./CalendarPanel";
import DutiesPanel from "./DutiesPanel";
import LogPanel from "./LogPanel";
import KeysPanel, { NewAgentModal, LetterModal } from "./KeysPanel";
import TastesPanel from "./TastesPanel";
import RulesPanel from "./RulesPanel";
import LobeDrawer from "./LobeDrawer";
import CoreModal from "./CoreModal";
import { agentActivity } from "@/lib/derive";
import { timeAgo } from "@/lib/utils";

interface Payload {
  username: string;
  brain: BrainData;
  uploads: boolean;
}

export default function Dashboard() {
  const router = useRouter();
  const [data, setData] = useState<Payload | null>(null);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [highlight, setHighlight] = useState<string | null>(null);
  const [lobe, setLobe] = useState<string | null>(null);
  const [coreOpen, setCoreOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [letterFor, setLetterFor] = useState<string | null>(null);
  const [origin, setOrigin] = useState("");

  const refresh = useCallback(async () => {
    const res = await fetch("/api/u", { cache: "no-store" });
    if (res.status === 401) return router.replace("/auth?mode=login");
    if (!res.ok) return setError("بارگذاری مغز ممکن نشد.");
    setData(await res.json());
  }, [router]);

  useEffect(() => {
    setOrigin(window.location.origin);
    refresh();
    const t = setInterval(() => document.visibilityState === "visible" && refresh(), 30_000);
    return () => clearInterval(t);
  }, [refresh]);

  const op = useCallback(
    async <T,>(name: string, args: Record<string, unknown> = {}): Promise<T | null> => {
      const res = await fetch("/api/u", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ op: name, ...args }) });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setToast(body.error || "خطایی رخ داد");
        setTimeout(() => setToast(""), 3000);
        return null;
      }
      await refresh();
      return (body.result ?? null) as T | null;
    },
    [refresh],
  );

  const ctx: DashCtx | null = useMemo(
    () =>
      data && {
        brain: data.brain,
        username: data.username,
        uploads: data.uploads,
        origin,
        op,
        refresh,
        highlight,
        setHighlight,
        openLobe: setLobe,
        agent: (id?: string) => (id ? data.brain.agents.find((a) => a.id === id) : undefined),
      },
    [data, origin, op, refresh, highlight],
  );

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/");
    router.refresh();
  };

  if (!ctx)
    return (
      <div className="grid min-h-screen place-items-center">
        <motion.div animate={{ scale: [1, 1.08, 1] }} transition={{ repeat: Infinity, duration: 1.6 }} className="text-center">
          <Cartoon kind="brain" size={120} />
          <p className="muted mt-2">{error || "مغز در حال بیدار شدن..."}</p>
        </motion.div>
      </div>
    );

  const { brain } = ctx;
  const waiting = brain.agents.filter((a) => !a.joinedAt && !a.revoked);

  return (
    <Ctx.Provider value={ctx}>
      <header className="sticky top-0 z-30 mx-auto flex max-w-[1500px] items-center gap-2 px-3 pt-3 sm:px-5">
        <div className="glass flex w-full items-center gap-2 !rounded-2xl px-3 py-2">
          <span className="text-2xl">🧠</span>
          <h1 className="text-lg font-black">مغز ایجنت‌ها</h1>
          <span className="muted ltr hidden text-xs sm:inline">@{ctx.username}</span>
          <div className="mr-auto flex items-center gap-1.5">
            <button className="btn-ghost btn-sm" onClick={() => document.getElementById("keys")?.scrollIntoView({ behavior: "smooth" })}>⚙️ <span className="hidden sm:inline">تنظیمات</span></button>
            <ThemeToggle />
            <button className="btn-ghost btn-sm" onClick={logout}>🚪 <span className="hidden sm:inline">خروج</span></button>
          </div>
        </div>
      </header>

      {/* LTR grid so the profile column sits top-left as designed; each column is RTL inside. */}
      <main className="mx-auto flex max-w-[1500px] flex-col gap-4 p-3 sm:p-5 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)_minmax(0,1fr)] lg:items-start" style={{ direction: "ltr" }}>
        <div dir="rtl" className="flex flex-col gap-4">
          <ProfilePanel />
          <TasksPanel />
          <IdeasPanel />
          <ChatsPanel />
        </div>

        <div dir="rtl" className="order-first flex flex-col gap-4 lg:order-none">
          <section className="glass relative p-4">
            <Brain brain={brain} highlightId={highlight} onLobeClick={setLobe} onCoreClick={() => setCoreOpen(true)} />
            {brain.agents.length === 0 ? (
              <div className="text-center">
                <p className="mb-2 font-bold">مغزت خوابه! اولین ایجنت را بساز تا بیدار شه.</p>
                <button className="btn-primary" onClick={() => setCreating(true)}>🤖 ساخت اولین کلید ایجنت</button>
              </div>
            ) : (
              <div className="mt-2 flex flex-wrap justify-center gap-1.5">
                {brain.agents.filter((a) => a.joinedAt).map((a) => {
                  const act = agentActivity(a);
                  return (
                    <button key={a.id} onClick={() => setLobe(a.id)} onMouseEnter={() => setHighlight(a.id)} onMouseLeave={() => setHighlight(null)} className="chip !py-1 transition hover:scale-105">
                      <AgentFace color={a.color} size={18} grey={a.revoked} />
                      {a.name}
                      <span className={`h-2 w-2 rounded-full ${act === "active" ? "animate-pulse bg-emerald-500" : act === "sleeping" ? "bg-slate-300" : act === "revoked" ? "bg-rose-400" : "bg-amber-400"}`} />
                      <span className="muted">{timeAgo(a.lastSeen)}</span>
                    </button>
                  );
                })}
                {waiting.map((a) => (
                  <button key={a.id} onClick={() => setLetterFor(a.id)} className="chip border border-dashed border-violet-400 !py-1 opacity-80" title="هنوز وارد نشده؛ نامه‌ی معرفی را بفرست">
                    ⏳ {a.name} منتظر ورود
                  </button>
                ))}
              </div>
            )}
          </section>
          <RulesPanel />
          <TastesPanel />
          <CalendarPanel />
        </div>

        <div dir="rtl" className="flex flex-col gap-4">
          <div id="keys"><KeysPanel /></div>
          <DutiesPanel />
          <MailPanel />
          <ArchivePanel col="archive" />
          <ArchivePanel col="exchange" />
          <LogPanel />
        </div>
      </main>

      <footer className="muted pb-6 text-center text-xs">مغز ایجنت‌ها · ساخته شده با 💜</footer>

      <LobeDrawer agentId={lobe} onClose={() => setLobe(null)} />
      <CoreModal open={coreOpen} onClose={() => setCoreOpen(false)} />
      <NewAgentModal open={creating} onClose={() => setCreating(false)} onCreated={(id) => { setCreating(false); setLetterFor(id); }} />
      <LetterModal agent={brain.agents.find((a) => a.id === letterFor) || null} onClose={() => setLetterFor(null)} />

      <AnimatePresence>
        {toast && (
          <motion.div initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }} className="fixed bottom-4 left-1/2 z-[60] -translate-x-1/2 rounded-2xl bg-rose-500 px-4 py-2 text-sm font-bold text-white shadow-xl">
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </Ctx.Provider>
  );
}
