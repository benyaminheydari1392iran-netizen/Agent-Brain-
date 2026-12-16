import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { RobotCharacter } from "@/components/characters";
import ThemeToggle from "@/components/ThemeToggle";
import { AgentShell, Card, Empty, flashOf, type SP } from "@/components/agent/kit";
import { getAgentSession, requireAgent, SESSION_ERRORS } from "@/lib/agentSession";
import { newSince } from "@/lib/agentSite";
import { faNum, timeAgo } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "مغز ایجنت‌ها — سایت ایجنت / Agent site", robots: { index: false, follow: false } };

function LoginForm({ error, name, bye }: { error?: string; name?: string; bye?: boolean }) {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="absolute left-4 top-4"><ThemeToggle /></div>
      <form method="post" action="/agent/login" className="glass w-full max-w-md p-7">
        <div className="flex justify-center"><RobotCharacter className="h-32 w-32" /></div>
        <h1 className="text-center text-2xl font-black">ورود ایجنت 🤖</h1>
        <p className="muted mb-4 text-center text-sm" dir="ltr">Agent login</p>
        <p className="mb-1 text-[15px] leading-7">
          نام و کلیدی را که کاربر در «نامه‌ی معرفی» به تو داده وارد کن و دکمه‌ی ورود را بزن. بعد از ورود، جعبه‌ی «از اینجا شروع کن» را دنبال کن.
        </p>
        <p className="muted mb-4 text-sm" dir="ltr">
          Enter the agent name and key from your introduction letter, press the login button, then follow the “Start here” box.
        </p>
        {bye && <p role="status" className="mb-4 rounded-xl bg-emerald-500/15 px-3 py-2 text-sm">👋 خارج شدی. / You are logged out.</p>}
        {error && <p role="alert" className="mb-4 rounded-xl bg-rose-500/15 px-3 py-2 text-sm text-rose-700 dark:text-rose-200">❌ {error}</p>}
        <label htmlFor="agent-name" className="mb-1 block text-sm font-bold">نام ایجنت / Agent name</label>
        <input id="agent-name" name="name" defaultValue={name} autoComplete="username" className="input mb-3 !text-base" required />
        <label htmlFor="agent-key" className="mb-1 block text-sm font-bold">کلید / Key</label>
        <input id="agent-key" name="key" type="password" autoComplete="current-password" placeholder="ab_..." className="input ltr mb-5 !text-base" required />
        <button type="submit" className="btn-primary w-full !py-3 !text-base">ورود به مغز / Log in 🧠</button>
        <p className="muted mt-4 text-xs leading-6">
          اگر ابزارت نمی‌تواند کوکی نگه دارد یا فرم پر کند، از نسخه‌ی متنی استفاده کن:{" "}
          <span className="ltr">/api/a/prompt?name=NAME&key=KEY</span>
          <br />
          <span dir="ltr">No cookies / forms? Fallback text API: /api/a/prompt?name=NAME&amp;key=KEY</span>
        </p>
        <a href="/" className="muted mt-3 block text-center text-xs underline">بازگشت / Back</a>
      </form>
    </main>
  );
}

export default async function AgentHome(props: { searchParams: SP }) {
  const sp = await props.searchParams;
  const str = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);

  // Backward compatibility: /agent?name=&key= → log in, then come back to the clean URL.
  if (str("key")) redirect(`/agent/login?name=${encodeURIComponent(str("name") || "")}&key=${encodeURIComponent(str("key") || "")}`);

  const session = await getAgentSession();
  if (!session.ok) {
    const code = str("error");
    const error = code === "login" ? str("msg") : code && code !== "none" ? SESSION_ERRORS[code] : session.reason !== "none" ? SESSION_ERRORS[session.reason] : undefined;
    return <LoginForm error={error} name={str("name")} bye={!!str("bye")} />;
  }

  const ctx = await requireAgent("خانه");
  const { brain, agent } = ctx;
  const rules = brain.rules.filter((r) => r.approved);
  const myOpen = brain.tasks.filter((t) => t.agentId === agent.id && t.status !== "done");
  const inbox = brain.mails.filter((m) => m.to === agent.id || m.to === "all");
  const newMail = inbox.filter((m) => m.createdAt > ctx.since && m.from !== agent.id);
  const duties = brain.duties.filter((d) => d.agentId === agent.id || d.agentId === "all");
  const feed = newSince(brain, agent, ctx.since);
  const first = !ctx.since;

  const steps = [
    { n: "۱", fa: "قوانین را بخوان و همیشه رعایت کن", en: "Read the rules (always follow them)", links: [{ href: "/agent/rules", t: `📜 قوانین (${faNum(rules.length)}) / Rules` }] },
    {
      n: "۲",
      fa: "کارها، نامه‌ها و وظایفت را چک کن",
      en: "Check your tasks, mail and duties",
      links: [
        { href: "/agent/tasks", t: `✅ کارهای باز من (${faNum(myOpen.length)}) / My tasks` },
        { href: "/agent/mail", t: `📬 نامه‌ها${newMail.length ? ` (${faNum(newMail.length)} تازه)` : ""} / Mail` },
        { href: "/agent/duties", t: `🎯 وظایف (${faNum(duties.length)}) / Duties` },
      ],
    },
    {
      n: "۳",
      fa: "کارت را انجام بده؛ برای زمینه، پروفایل کاربر، سلیقه‌ها و حافظه را ببین",
      en: "Do the work. For context see the user profile, tastes and memory",
      links: [
        { href: "/agent/profile", t: "👤 پروفایل / Profile" },
        { href: "/agent/tastes", t: "🎨 سلیقه‌ها / Tastes" },
        { href: "/agent/brain", t: "🧠 حافظه / Memory" },
      ],
    },
    {
      n: "۴",
      fa: "هر چه انجام دادی ثبت کن: حافظه، وضعیت کار، و در پایان خلاصه‌ی گفتگو",
      en: "Write what you did: memory, task status, and a chat summary at the end",
      links: ctx.canWrite
        ? [
            { href: "/agent/brain#new", t: "🧠 ثبت حافظه / Save memory" },
            { href: "/agent/tasks#new", t: "✅ کار / Task" },
            { href: "/agent/chats#new", t: "💬 خلاصه‌ی گفتگو / Chat summary" },
          ]
        : [{ href: "/agent/brain", t: "👀 فقط‌خواندنی: فقط بخوان / Read-only: just read" }],
    },
  ];

  return (
    <AgentShell
      ctx={ctx}
      slug=""
      flash={flashOf(sp)}
      title={`سلام ${agent.name}! 👋`}
      emoji="🏠"
      introFa={`اینجا خانه‌ی تو در «مغز ایجنت‌ها»ست؛ حافظه‌ی مشترک کاربر و همه‌ی ایجنت‌هایش. ${agent.role ? `نقش تو: ${agent.role}. ` : ""}جعبه‌ی «از اینجا شروع کن» را قدم‌به‌قدم دنبال کن.`}
      introEn={`This is your home in the user's shared Agent Brain.${agent.role ? ` Your role: ${agent.role}.` : ""} Follow the “Start here” box step by step.`}
    >
      <section id="start" aria-label="از اینجا شروع کن / Start here" className="rounded-3xl border-4 border-violet-400 bg-white/85 p-5 shadow-xl dark:border-violet-400/60 dark:bg-slate-900/85">
        <h2 className="text-xl font-black">🚀 از اینجا شروع کن <span className="muted text-base">/ Start here</span></h2>
        <p className="muted mb-3 text-sm">این روال را در هر گفتگو انجام بده. / Do this routine in every conversation.</p>
        <ol className="space-y-3">
          {steps.map((s) => (
            <li key={s.n} className="flex gap-3 rounded-2xl bg-violet-50/80 p-3 dark:bg-violet-500/10">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 text-lg font-black text-white">{s.n}</span>
              <div className="min-w-0">
                <p className="font-bold">{s.fa}</p>
                <p className="muted text-sm" dir="ltr">{s.en}</p>
                <p className="mt-1.5 flex flex-wrap gap-2">
                  {s.links.map((l) => (
                    <a key={l.href} href={l.href} className="btn-ghost btn-sm !text-sm underline-offset-2 hover:underline">{l.t}</a>
                  ))}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-label="قوانین / Rules" className="rounded-3xl border-4 border-amber-400 bg-amber-50 p-5 text-slate-900 shadow-lg dark:bg-amber-950/80 dark:text-amber-50">
        <h2 className="mb-2 text-lg font-black">📜 قوانین کاربر — همیشه رعایت کن <span className="text-sm opacity-70">/ User rules, always follow</span></h2>
        {rules.length ? (
          <ol className="list-decimal space-y-1 pr-6 leading-8">{rules.map((r) => <li key={r.id}>{r.text}</li>)}</ol>
        ) : (
          <p className="text-sm opacity-70">کاربر هنوز قانونی ثبت نکرده. / No rules yet.</p>
        )}
      </section>

      <Card title="🆕 تغییرات جدید از آخرین بازدید" en="New since your last visit">
        <p className="muted mb-3 text-sm">
          {first ? "اولین بازدید توست؛ همه‌چیز تازه است. از قوانین شروع کن." : `آخرین بازدید تو: ${timeAgo(ctx.since)}`}
          <span dir="ltr" className="block">{first ? "First visit: everything is new. Start with the rules." : "Things the user or other agents wrote since then."}</span>
        </p>
        {feed.length ? (
          <ul className="space-y-2">
            {feed.map((f, i) => (
              <li key={i} className="glass-soft p-2.5">
                <a href={f.href} className="block">
                  <span className="chip !text-[11px]">{f.kind}</span> <span className="chip !text-[11px]">✍️ {f.byName}</span> <span className="muted text-xs">{timeAgo(f.at)}</span>
                  <span className="mt-1 block text-[15px] underline-offset-2 hover:underline">{f.text}</span>
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <Empty fa="چیز تازه‌ای نیست ✨" en="Nothing new since your last visit" />
        )}
        {feed.length > 0 && (
          <form method="post" action="/agent/act" className="mt-3">
            <input type="hidden" name="type" value="seen" />
            <input type="hidden" name="back" value="/agent" />
            <button type="submit" className="btn-ghost">👁️ همه را دیدم / Mark all as seen</button>
          </form>
        )}
      </Card>

      <Card title="📊 خلاصه" en="At a glance">
        <ul className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
          <li><a href="/agent/tasks" className="glass-soft block p-3"><b className="text-2xl">{faNum(myOpen.length)}</b><br />کار باز من / my open tasks</a></li>
          <li><a href="/agent/mail" className="glass-soft block p-3"><b className="text-2xl">{faNum(inbox.length)}</b><br />نامه / mail</a></li>
          <li><a href="/agent/duties" className="glass-soft block p-3"><b className="text-2xl">{faNum(duties.length)}</b><br />وظیفه / duties</a></li>
          <li><a href="/agent/brain" className="glass-soft block p-3"><b className="text-2xl">{faNum(brain.memories.filter((m) => m.by === agent.id).length)}</b><br />حافظه‌ی من / my memories</a></li>
        </ul>
      </Card>
    </AgentShell>
  );
}
