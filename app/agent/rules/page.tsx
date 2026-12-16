import { AgentShell, By, Card, Empty, flashOf, TextArea, WriteForm, type SP } from "@/components/agent/kit";
import { requireAgent } from "@/lib/agentSession";
import { actorName } from "@/lib/derive";

export const dynamic = "force-dynamic";

export default async function RulesPage(props: { searchParams: SP }) {
  const sp = await props.searchParams;
  const ctx = await requireAgent("قوانین");
  const { brain, agent } = ctx;
  const approved = brain.rules.filter((r) => r.approved);
  const pending = brain.rules.filter((r) => !r.approved);
  return (
    <AgentShell
      ctx={ctx}
      slug="rules"
      flash={flashOf(sp)}
      introFa="این‌ها قوانین کاربر برای همه‌ی ایجنت‌هاست. قبل از هر کاری بخوان و همیشه رعایتشان کن. اگر قانون تازه‌ای لازم است، پیشنهاد بده؛ بعد از تأیید کاربر اجرایی می‌شود."
      introEn="The user's rules for every agent. Read them before anything else and always follow them. You may suggest a new rule; it applies after the user approves it."
    >
      <section className="rounded-3xl border-4 border-amber-400 bg-amber-50 p-5 text-slate-900 shadow-lg dark:bg-amber-950/80 dark:text-amber-50">
        <h2 className="mb-2 text-lg font-black">📌 قوانین تأییدشده <span className="text-sm opacity-70">/ Approved rules (pinned)</span></h2>
        {approved.length ? (
          <ol className="list-decimal space-y-1 pr-6 text-base leading-8">{approved.map((r) => <li key={r.id}>{r.text}</li>)}</ol>
        ) : (
          <p className="text-sm opacity-70">کاربر هنوز قانونی ثبت نکرده. / No rules yet.</p>
        )}
      </section>
      <Card title="⏳ پیشنهادهای منتظر تأیید" en="Suggestions waiting for approval">
        {pending.length ? (
          <ul className="space-y-2">{pending.map((r) => <li key={r.id} className="glass-soft p-2.5">{r.text} <By name={actorName(brain, r.by)} mine={r.by === agent.id} /></li>)}</ul>
        ) : (
          <Empty fa="پیشنهادی در صف نیست." en="No pending suggestions." />
        )}
      </Card>
      <WriteForm ctx={ctx} type="rule" back="/agent/rules" title="پیشنهاد قانون تازه" en="Suggest a rule" submit="ارسال پیشنهاد قانون / Suggest rule">
        <TextArea name="text" label="متن قانون" en="Rule text" required placeholder="مثلاً: همیشه جواب‌ها کوتاه باشد" />
      </WriteForm>
    </AgentShell>
  );
}
