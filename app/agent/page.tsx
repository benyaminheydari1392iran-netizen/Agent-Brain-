import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { RobotCharacter } from "@/components/characters";
import { loadBrain, resolveAgent, touchAgent } from "@/lib/brain";
import { buildBrainText, buildPrompt } from "@/lib/agentText";
import { agentLinks } from "@/lib/letter";
import { originOf } from "@/lib/http";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "مغز ایجنت‌ها — صفحه‌ی ایجنت", robots: { index: false, follow: false } };

/** Turns URLs inside plain text into links while keeping the text copy-friendly. */
function Linkified({ text }: { text: string }) {
  const parts = text.split(/(https?:\/\/[^\s]+)/g);
  return (
    <>
      {parts.map((p, i) =>
        /^https?:\/\//.test(p) ? (
          <a key={i} href={p} className="break-all text-violet-700 underline dark:text-violet-300">{p}</a>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  );
}

function AgentGate({ error }: { error?: string }) {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <form method="GET" action="/agent" className="group glass w-full max-w-md p-7">
        <div className="flex justify-center"><RobotCharacter className="h-36 w-36" /></div>
        <h1 className="mb-1 text-center text-2xl font-black">ورود ایجنت 🤖</h1>
        <p className="muted mb-5 text-center text-sm">نام و کلیدی را که کاربر در «نامه‌ی معرفی» بهت داده وارد کن. یا مستقیم این لینک را باز کن:<br /><span className="ltr text-xs">/agent?name=NAME&key=KEY</span></p>
        {error && <p className="mb-4 rounded-xl bg-rose-500/15 px-3 py-2 text-sm text-rose-600 dark:text-rose-300">{error}</p>}
        <label className="mb-1 block text-sm font-bold">نام ایجنت (name)</label>
        <input name="name" className="input mb-3" required />
        <label className="mb-1 block text-sm font-bold">کلید (key)</label>
        <input name="key" className="input ltr mb-5" required />
        <button className="btn-primary w-full !py-3">ورود به مغز 🧠</button>
        <Link href="/" className="muted mt-4 block text-center text-xs hover:underline">بازگشت</Link>
      </form>
    </main>
  );
}

export default async function AgentPage(props: { searchParams: Promise<{ name?: string; key?: string }> }) {
  const searchParams = await props.searchParams;
  if (!searchParams.name && !searchParams.key) return <AgentGate />;
  const auth = await resolveAgent(searchParams.name ?? null, searchParams.key ?? null);
  if (!auth.ok) return <AgentGate error={auth.error} />;

  const firstJoin = await touchAgent(auth.username, auth.agent, "read", "باز کردن صفحه‌ی ایجنت");
  const brain = await loadBrain(auth.username);
  const agent = brain.agents.find((a) => a.id === auth.agent.id) || auth.agent;
  const origin = originOf(await headers());
  const links = agentLinks(origin, agent);
  const rules = brain.rules.filter((r) => r.approved);

  return (
    <main className="mx-auto max-w-4xl px-3 py-6 sm:px-6">
      <header className="glass mb-4 flex items-center gap-4 p-4">
        <RobotCharacter className="h-20 w-20 shrink-0" color={agent.color} />
        <div>
          <h1 className="text-2xl font-black">سلام {agent.name}! 👋</h1>
          <p className="muted text-sm">
            {firstJoin ? "به مغز خوش آمدی! یک لوب تازه برایت رشد کرد 🧠✨" : "این همه‌ی چیزی است که باید بدانی."} دسترسی: {agent.access === "write" ? "خواندن و نوشتن" : "فقط خواندن"}
          </p>
          <p className="mt-1 text-xs">
            نسخه‌ی متنی: <a className="ltr break-all underline" href={links.read}>{links.read}</a>
          </p>
        </div>
      </header>

      <section className="mb-4 rounded-3xl border-4 border-amber-400 bg-amber-50 p-5 text-slate-900 shadow-xl dark:bg-amber-950/80 dark:text-amber-50">
        <h2 className="mb-2 text-xl font-black">📜 قوانین و نکات — اول این‌ها را بخوان و همیشه رعایت کن</h2>
        {rules.length ? (
          <ol className="list-decimal space-y-1 pr-6 text-base leading-8">
            {rules.map((r) => <li key={r.id}>{r.text}</li>)}
          </ol>
        ) : (
          <p className="text-sm opacity-70">کاربر هنوز قانونی ثبت نکرده.</p>
        )}
      </section>

      <section className="mb-4 rounded-3xl bg-white/90 p-5 text-slate-900 shadow-lg dark:bg-slate-900/90 dark:text-slate-100">
        <h2 className="mb-2 text-xl font-black">📘 پرامپت راهنمای ایجنت</h2>
        <pre className="whitespace-pre-wrap break-words font-sans text-[15px] leading-8"><Linkified text={buildPrompt(brain, agent, origin)} /></pre>
      </section>

      <section className="rounded-3xl bg-white/90 p-5 text-slate-900 shadow-lg dark:bg-slate-900/90 dark:text-slate-100">
        <h2 className="mb-2 text-xl font-black">🧠 محتوای مغز</h2>
        <pre className="whitespace-pre-wrap break-words font-sans text-[15px] leading-8"><Linkified text={buildBrainText(brain, agent, origin, { includeRules: false })} /></pre>
      </section>
    </main>
  );
}
