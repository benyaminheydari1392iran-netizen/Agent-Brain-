import { AgentShell, Card, Empty, Field, flashOf, TextArea, WriteForm, type SP } from "@/components/agent/kit";
import { requireAgent } from "@/lib/agentSession";
import { actorName } from "@/lib/derive";

export const dynamic = "force-dynamic";

export default async function TastesPage(props: { searchParams: SP }) {
  const sp = await props.searchParams;
  const ctx = await requireAgent("سلیقه‌ها");
  const { brain } = ctx;
  const cats = Array.from(new Set(brain.tastes.map((t) => t.category)));
  return (
    <AgentShell
      ctx={ctx}
      slug="tastes"
      flash={flashOf(sp)}
      introFa="علایق و سلیقه‌های کاربر (غذا، موسیقی، فیلم، سبک کار...). کارت را طبق این‌ها انجام بده. اگر سلیقه‌ی تازه‌ای فهمیدی، پیشنهاد بده؛ تا تأیید کاربر «پیشنهادی» می‌ماند."
      introEn="The user's interests and tastes (food, music, films, work style...). Use them in your work. Suggest new ones; they stay “suggested” until the user approves."
    >
      {cats.length ? (
        cats.map((c) => (
          <Card key={c} title={`🎨 ${c}`}>
            <ul className="space-y-1.5">
              {brain.tastes.filter((t) => t.category === c).map((t) => (
                <li key={t.id} className="glass-soft p-2.5">{t.text} {!t.accepted && <span className="chip !text-[11px]">⏳ پیشنهادی / suggested</span>} <span className="muted text-xs">— {actorName(brain, t.by)}</span></li>
              ))}
            </ul>
          </Card>
        ))
      ) : (
        <Card title="🎨 سلیقه‌ها" en="Tastes"><Empty fa="هنوز چیزی ثبت نشده." en="Nothing yet." /></Card>
      )}
      <div id="new">
        <WriteForm ctx={ctx} type="taste" back="/agent/tastes" title="پیشنهاد سلیقه" en="Suggest a taste" submit="ثبت سلیقه / Save taste">
          <Field name="category" label="دسته" en="Category" placeholder="غذا، موسیقی، فیلم..." list="taste-cats" />
          <datalist id="taste-cats">{[...new Set([...cats, "غذا", "موسیقی", "فیلم", "کتاب", "سبک کار"])].map((c) => <option key={c} value={c} />)}</datalist>
          <TextArea name="text" label="سلیقه" en="Taste" required rows={2} placeholder="مثلاً: عاشق قورمه‌سبزی است" />
        </WriteForm>
      </div>
    </AgentShell>
  );
}
