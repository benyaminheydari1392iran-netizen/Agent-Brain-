import { AgentShell, Card, Empty, Field, flashOf, TextArea, WriteForm, type SP } from "@/components/agent/kit";
import { UserAvatar } from "@/components/characters";
import { requireAgent } from "@/lib/agentSession";
import { actorName, conflicts } from "@/lib/derive";

export const dynamic = "force-dynamic";

export default async function ProfilePage(props: { searchParams: SP }) {
  const sp = await props.searchParams;
  const ctx = await requireAgent("پروفایل");
  const { brain, agent } = ctx;
  const p = brain.profile;
  const facts = brain.memories.filter((m) => m.aboutUser && !m.rejected);
  const conf = conflicts(brain.memories);
  return (
    <AgentShell
      ctx={ctx}
      slug="profile"
      flash={flashOf(sp)}
      introFa="کاربر کیست: نام، سن، شغل و دانسته‌هایی که ایجنت‌ها درباره‌اش ثبت کرده‌اند. پروفایل را فقط کاربر تغییر می‌دهد؛ تو می‌توانی دانسته‌ی تازه درباره‌ی کاربر ثبت کنی."
      introEn="Who the user is: name, age, job and facts agents recorded. Only the user edits the profile; you can add new facts about the user."
    >
      <Card title="👤 پروفایل" en="Profile">
        <div className="flex flex-wrap items-center gap-4">
          <UserAvatar avatar={p.avatar} size={96} />
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
            <dt className="font-bold">نام / name</dt><dd>{[p.firstName, p.lastName].filter(Boolean).join(" ") || "—"}</dd>
            <dt className="font-bold">سن / age</dt><dd>{p.age || "—"}</dd>
            <dt className="font-bold">شغل / job</dt><dd>{p.job || "—"}</dd>
          </dl>
        </div>
      </Card>
      <Card title="📚 دانسته‌ها درباره‌ی کاربر" en="Facts about the user">
        {facts.length ? (
          <ul className="space-y-2">{facts.map((m) => <li key={m.id} className="glass-soft p-2.5">{m.key && <span className="chip !text-[11px]">{m.key}</span>} {m.text} <span className="muted text-xs">— {actorName(brain, m.by)}{m.by === agent.id ? " (تو)" : ""}</span></li>)}</ul>
        ) : (
          <Empty fa="هنوز چیزی ثبت نشده." en="Nothing recorded yet." />
        )}
        {conf.length > 0 && (
          <div className="mt-3 rounded-2xl border-2 border-rose-300 p-3 text-sm">
            <p className="font-bold">⚠️ تعارض‌ها (منتظر انتخاب کاربر) / Conflicts waiting for the user</p>
            <ul className="mt-1 space-y-1">{conf.map((c) => <li key={c.key}>• {c.key}: {c.memories.map((m) => `«${m.text}» (${actorName(brain, m.by)})`).join(" ↔ ")}</li>)}</ul>
          </div>
        )}
      </Card>
      <div id="new">
        <WriteForm ctx={ctx} type="memory" back="/agent/profile" title="ثبت دانسته درباره‌ی کاربر" en="Save a fact about the user" submit="ثبت دانسته / Save fact" hidden={{ about_user: "1" }}>
          <TextArea name="text" label="دانسته" en="Fact" required placeholder="مثلاً: کاربر در تهران زندگی می‌کند" rows={2} />
          <Field name="fact" label="کلید کوتاه (اختیاری؛ برای تشخیص تعارض)" en="Short key, optional (for conflict detection)" placeholder="city" ltr hint="اگر دو ایجنت برای یک کلید جواب متفاوت بدهند، کاربر درستش را انتخاب می‌کند. / Same key + different answers = conflict the user resolves." />
        </WriteForm>
      </div>
    </AgentShell>
  );
}
