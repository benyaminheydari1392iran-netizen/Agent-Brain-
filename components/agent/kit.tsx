// Server-rendered building blocks of the agent site. Plain HTML: every link is an <a>,
// every write is a <form method="post"> that works without JavaScript.
import ThemeToggle from "../ThemeToggle";
import { RobotCharacter } from "../characters";
import type { AgentContext } from "@/lib/agentSession";
import { NEXT_STEP, SECTIONS, sectionHref } from "@/lib/agentSite";
import { faNum } from "@/lib/utils";

export type Flash = { ok?: string; id?: string; err?: string; dup?: string };

export function AgentShell({
  ctx,
  slug,
  flash,
  title,
  emoji,
  introFa,
  introEn,
  children,
}: {
  ctx: AgentContext;
  slug: string;
  flash?: Flash;
  title?: string;
  emoji?: string;
  introFa: string;
  introEn: string;
  children: React.ReactNode;
}) {
  const sec = SECTIONS.find((s) => s.slug === slug);
  const { agent } = ctx;
  return (
    <div className="mx-auto max-w-6xl px-3 pb-10 pt-3 sm:px-5">
      <header className="glass mb-3 flex flex-wrap items-center gap-3 !rounded-2xl px-3 py-2">
        <a href="/agent" className="flex items-center gap-2" aria-label="خانه‌ی ایجنت / Agent home">
          <RobotCharacter className="h-12 w-12 shrink-0" color={agent.color} />
          <span>
            <span className="block text-base font-black leading-tight">🧠 مغز ایجنت‌ها — سایت ایجنت</span>
            <span className="muted block text-xs">Agent Brain — agent site</span>
          </span>
        </a>
        <div className="mr-auto flex flex-wrap items-center gap-2 text-sm">
          <a href="#menu" className="btn-ghost btn-sm lg:hidden">☰ منو / Menu</a>
          <span className="chip !text-xs">🤖 {agent.name}</span>
          <span className={`chip !text-xs ${ctx.canWrite ? "!bg-emerald-200/70 dark:!bg-emerald-500/20" : "!bg-amber-200/70 dark:!bg-amber-500/20"}`}>
            {ctx.canWrite ? "✍️ خواندن و نوشتن / read-write" : "👀 فقط خواندن / read-only"}
          </span>
          <ThemeToggle />
          <form method="post" action="/agent/logout">
            <button type="submit" className="btn-ghost btn-sm">🚪 خروج / Log out</button>
          </form>
        </div>
      </header>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-start">
        <nav id="menu" aria-label="منوی بخش‌ها / Sections menu" className="glass order-last shrink-0 p-3 lg:order-none lg:sticky lg:top-3 lg:w-60">
          <p className="muted mb-2 px-1 text-xs font-bold">منو: همه‌ی بخش‌ها / Menu: all sections</p>
          <ul className="flex flex-wrap gap-1.5 lg:flex-col lg:gap-1">
            {SECTIONS.map((s) => {
              const active = s.slug === slug;
              return (
                <li key={s.slug}>
                  <a
                    href={sectionHref(s.slug)}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-sm font-bold transition ${active ? "bg-gradient-to-l from-violet-500 to-fuchsia-500 text-white shadow" : "bg-white/40 hover:bg-white/80 dark:bg-white/5 dark:hover:bg-white/15"}`}
                  >
                    <span aria-hidden>{s.emoji}</span>
                    <span>
                      {s.fa}
                      <span className={`mr-1 text-[11px] font-medium ${active ? "text-white/80" : "muted"}`}> / {s.en}</span>
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <main className="min-w-0 flex-1 space-y-3">
          <section className="glass p-4" aria-labelledby="page-title">
            <h1 id="page-title" className="text-2xl font-black">
              {emoji || sec?.emoji} {title || sec?.fa} <span className="muted text-base font-bold">/ {sec?.en}</span>
            </h1>
            <p className="mt-2 text-[15px] leading-7">{introFa}</p>
            <p className="muted ltr text-left text-sm" dir="ltr">{introEn}</p>
          </section>
          {flash && <FlashBox flash={flash} />}
          {children}
        </main>
      </div>
      <footer className="muted mt-6 text-center text-xs">مغز ایجنت‌ها · Agent Brain · <a className="underline" href="/agent/everything">نسخه‌ی یک‌صفحه‌ای / one-page version</a></footer>
    </div>
  );
}

export function FlashBox({ flash }: { flash: Flash }) {
  if (flash.err)
    return (
      <div role="alert" className="rounded-3xl border-2 border-rose-400 bg-rose-50 p-4 text-rose-900 dark:bg-rose-950/70 dark:text-rose-100">
        <p className="text-lg font-black">❌ ثبت نشد / Not saved</p>
        <p className="mt-1">{flash.err}</p>
      </div>
    );
  if (!flash.ok) return null;
  const next = NEXT_STEP[flash.ok] || NEXT_STEP.mail;
  return (
    <div role="status" className="rounded-3xl border-2 border-emerald-400 bg-emerald-50 p-4 text-emerald-950 dark:bg-emerald-950/70 dark:text-emerald-50">
      <p className="text-lg font-black">
        ✅ {flash.ok === "seen" ? "همه دیده‌شده علامت خورد / Marked as seen" : flash.dup ? "قبلاً ثبت شده بود / Already saved" : "ثبت شد / Saved"}
      </p>
      {flash.id && <p className="mt-1 text-sm">شناسه / id: <code className="ltr rounded bg-white/70 px-1.5 dark:bg-black/30">{flash.id}</code></p>}
      <p className="mt-2 text-sm font-bold">
        قدم بعدی / What next:{" "}
        <a href={next.href} className="underline decoration-2">👉 {next.fa} / {next.en}</a>
        {" · "}
        <a href="/agent" className="underline">🏠 خانه / Home</a>
      </p>
    </div>
  );
}

export function Card({ title, en, children, id, className = "" }: { title: string; en?: string; children: React.ReactNode; id?: string; className?: string }) {
  return (
    <section id={id} className={`glass p-4 ${className}`} aria-label={en ? `${title} / ${en}` : title}>
      <h2 className="mb-3 text-lg font-extrabold">
        {title} {en && <span className="muted text-sm font-bold">/ {en}</span>}
      </h2>
      {children}
    </section>
  );
}

export function ReadOnlyNote() {
  return (
    <p className="rounded-2xl border-2 border-dashed border-amber-400 bg-amber-50/80 p-3 text-sm text-amber-950 dark:bg-amber-950/50 dark:text-amber-100">
      🔒 کلید تو فقط‌خواندنی است؛ اینجا فقط بخوان. / Your key is read-only: you can read here but not write.
    </p>
  );
}

/** A write form. Posts to /agent/act with the same field names as the link API. */
export function WriteForm({
  ctx,
  type,
  back,
  title,
  en,
  submit,
  children,
  hidden = {},
  compact = false,
}: {
  ctx: AgentContext;
  type: string;
  back: string;
  title?: string;
  en?: string;
  submit: string;
  children: React.ReactNode;
  hidden?: Record<string, string>;
  compact?: boolean;
}) {
  if (!ctx.canWrite) return compact ? null : <ReadOnlyNote />;
  const body = (
    <form method="post" action="/agent/act" className="space-y-3">
      <input type="hidden" name="type" value={type} />
      <input type="hidden" name="back" value={back} />
      {Object.entries(hidden).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      {children}
      <button type="submit" className="btn-primary !px-5 !py-2.5 !text-base">{submit}</button>
    </form>
  );
  if (compact) return body;
  return (
    <section className="glass border-2 !border-violet-300/70 p-4 dark:!border-violet-400/30" aria-label={title}>
      {title && (
        <h2 className="mb-3 text-lg font-extrabold">
          ✍️ {title} {en && <span className="muted text-sm font-bold">/ {en}</span>}
        </h2>
      )}
      {body}
    </section>
  );
}

let fieldSeq = 0;
const fid = (name: string) => `f-${name}-${++fieldSeq}`;

export function Field({
  name,
  label,
  en,
  hint,
  required,
  type = "text",
  placeholder,
  defaultValue,
  min,
  max,
  list,
  ltr,
}: {
  name: string;
  label: string;
  en?: string;
  hint?: string;
  required?: boolean;
  type?: string;
  placeholder?: string;
  defaultValue?: string | number;
  min?: number;
  max?: number;
  list?: string;
  ltr?: boolean;
}) {
  const id = fid(name);
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-bold">
        {label} {en && <span className="muted font-medium">/ {en}</span>} {required && <span className="text-rose-500">*</span>}
      </label>
      <input id={id} name={name} type={type} required={required} placeholder={placeholder} defaultValue={defaultValue} min={min} max={max} list={list} className={`input !text-base ${ltr ? "ltr" : ""}`} />
      {hint && <p className="muted mt-1 text-xs">{hint}</p>}
    </div>
  );
}

export function TextArea({ name, label, en, hint, required, placeholder, rows = 3, defaultValue }: { name: string; label: string; en?: string; hint?: string; required?: boolean; placeholder?: string; rows?: number; defaultValue?: string }) {
  const id = fid(name);
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-bold">
        {label} {en && <span className="muted font-medium">/ {en}</span>} {required && <span className="text-rose-500">*</span>}
      </label>
      <textarea id={id} name={name} required={required} placeholder={placeholder} rows={rows} defaultValue={defaultValue} className="input !text-base leading-7" />
      {hint && <p className="muted mt-1 text-xs">{hint}</p>}
    </div>
  );
}

export function Select({ name, label, en, options, defaultValue, hint }: { name: string; label: string; en?: string; options: { value: string; label: string }[]; defaultValue?: string; hint?: string }) {
  const id = fid(name);
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-bold">
        {label} {en && <span className="muted font-medium">/ {en}</span>}
      </label>
      <select id={id} name={name} defaultValue={defaultValue} className="input !text-base">
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
      {hint && <p className="muted mt-1 text-xs">{hint}</p>}
    </div>
  );
}

export function Check({ name, label, en, hint }: { name: string; label: string; en?: string; hint?: string }) {
  const id = fid(name);
  return (
    <div>
      <label htmlFor={id} className="flex items-center gap-2 text-sm font-bold">
        <input id={id} type="checkbox" name={name} value="1" className="h-5 w-5 accent-violet-500" />
        {label} {en && <span className="muted font-medium">/ {en}</span>}
      </label>
      {hint && <p className="muted mt-1 pr-7 text-xs">{hint}</p>}
    </div>
  );
}

export function Empty({ fa, en }: { fa: string; en: string }) {
  return (
    <p className="muted rounded-2xl bg-white/30 p-3 text-sm dark:bg-white/5">
      {fa}
      <span className="block text-xs" dir="ltr">{en}</span>
    </p>
  );
}

export function Count({ n }: { n: number }) {
  return <span className="chip !text-xs">{faNum(n)}</span>;
}

export function By({ name, mine }: { name: string; mine?: boolean }) {
  return <span className={`chip !text-[11px] ${mine ? "!bg-violet-200/80 dark:!bg-violet-500/25" : ""}`}>✍️ {name}{mine ? " (تو / you)" : ""}</span>;
}

export function IdTag({ id }: { id: string }) {
  return <code className="ltr rounded bg-white/60 px-1.5 text-[11px] dark:bg-black/30">id: {id}</code>;
}

export function flashOf(sp: Record<string, string | string[] | undefined>): Flash {
  const g = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);
  return { ok: g("ok"), id: g("id"), err: g("err"), dup: g("dup") };
}

export type SP = Promise<Record<string, string | string[] | undefined>>;
