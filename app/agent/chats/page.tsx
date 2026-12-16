import { AgentShell, Card, Empty, Field, flashOf, IdTag, Select, TextArea, WriteForm, type SP } from "@/components/agent/kit";
import { requireAgent } from "@/lib/agentSession";
import { actorName } from "@/lib/derive";
import { faDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ChatsPage(props: { searchParams: SP }) {
  const sp = await props.searchParams;
  const ctx = await requireAgent("مباحث");
  const { brain } = ctx;
  const q = typeof sp.q === "string" ? sp.q.trim().toLowerCase() : "";
  const chats = brain.chats.filter((c) => !q || [c.title, c.summary, c.details || "", c.tags.join(" ")].join(" ").toLowerCase().includes(q)).slice(0, 60);
  return (
    <AgentShell
      ctx={ctx}
      slug="chats"
      flash={flashOf(sp)}
      introFa="خلاصه‌ی گفتگوهای ایجنت‌ها با کاربر. در پایان هر گفتگو حتماً یک خلاصه با فرم «ثبت خلاصه‌ی گفتگو» بنویس. اگر ادامه‌ی گفتگوی قبلی است، آن را در «گفتگوی مرتبط» انتخاب کن."
      introEn="Summaries of agents' chats with the user. At the end of EVERY chat, save a summary with the form. If it continues an earlier chat, pick it as “related”."
    >
      <div id="new">
        <WriteForm ctx={ctx} type="chat" back="/agent/chats" title="ثبت خلاصه‌ی گفتگو" en="Save chat summary" submit="ثبت خلاصه‌ی گفتگو / Save chat summary">
          <Field name="title" label="عنوان" en="Title" required placeholder="مثلاً: برنامه‌ریزی سفر" />
          <Field name="summary" label="خلاصه‌ی یک‌خطی" en="One-line summary" required />
          <TextArea name="details" label="جزئیات (اختیاری)" en="Details (optional)" rows={3} />
          <div className="grid gap-3 sm:grid-cols-3">
            <Field name="mood" label="حال‌وهوا (یک ایموجی)" en="Mood emoji" placeholder="😊" />
            <Field name="tags" label="برچسب‌ها (با کاما)" en="Tags, comma separated" placeholder="سفر, برنامه" />
            <Select name="related" label="گفتگوی مرتبط" en="Related chat" options={[{ value: "", label: "— هیچ / none —" }, ...brain.chats.slice(0, 30).map((c) => ({ value: c.id, label: c.title.slice(0, 50) }))]} />
          </div>
        </WriteForm>
      </div>
      <Card title="💬 مباحث" en="Discussions">
        <form method="get" action="/agent/chats" className="mb-3 flex gap-2">
          <label htmlFor="chat-q" className="sr-only">جستجو / Search</label>
          <input id="chat-q" name="q" defaultValue={q} className="input" placeholder="جستجو در مباحث / search" />
          <button type="submit" className="btn-ghost">🔎 جستجو / Search</button>
        </form>
        {chats.length ? (
          <ul className="space-y-2">
            {chats.map((c) => (
              <li key={c.id} className="glass-soft p-3">
                <p className="font-bold">{c.mood} {c.title}</p>
                <p className="text-sm">{c.summary}</p>
                {c.details && <p className="muted mt-1 whitespace-pre-wrap text-sm">{c.details}</p>}
                <p className="muted mt-1 text-xs">
                  {actorName(brain, c.by)} · {faDate(c.createdAt)} {c.tags.length > 0 && `· #${c.tags.join(" #")}`} {c.relatedId && `· ↩ ادامه‌ی ${brain.chats.find((x) => x.id === c.relatedId)?.title || c.relatedId}`} · <IdTag id={c.id} />
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <Empty fa="گفتگویی پیدا نشد." en="No discussions found." />
        )}
      </Card>
    </AgentShell>
  );
}
