import { AgentShell, Card, Empty, flashOf, IdTag, TextArea, WriteForm, type SP } from "@/components/agent/kit";
import { requireAgent } from "@/lib/agentSession";
import { actorName } from "@/lib/derive";

export const dynamic = "force-dynamic";

const STATUS: Record<string, string> = { suggested: "⏳ منتظر تأیید / suggested", seed: "🌱 دانه / seed", tasked: "✅ تبدیل به کار شد / became a task", rejected: "✖️ رد شد / rejected" };

export default async function IdeasPage(props: { searchParams: SP }) {
  const sp = await props.searchParams;
  const ctx = await requireAgent("ایده‌ها");
  const { brain } = ctx;
  const ideas = brain.ideas.filter((i) => i.status !== "rejected");
  return (
    <AgentShell
      ctx={ctx}
      slug="ideas"
      flash={flashOf(sp)}
      introFa="ایده‌ها دانه‌هایی‌اند که با «برگ» (فکر تازه) رشد می‌کنند. ایده‌ی تازه پیشنهاد بده یا زیر یک ایده‌ی موجود برگ اضافه کن. کاربر ایده را تأیید می‌کند یا به کار تبدیلش می‌کند."
      introEn="Ideas are seeds that grow “leaves” (new thoughts). Suggest a new idea or add a leaf under an existing one. The user approves ideas or turns them into tasks."
    >
      <div id="new">
        <WriteForm ctx={ctx} type="idea" back="/agent/ideas" title="ایده‌ی تازه" en="New idea" submit="ثبت ایده / Save idea">
          <TextArea name="text" label="ایده" en="Idea" required rows={2} placeholder="مثلاً: اپ یادآور آب خوردن" />
        </WriteForm>
      </div>
      <Card title="💡 ایده‌ها" en={`Ideas (${ideas.length})`}>
        {ideas.length ? (
          <ul className="space-y-3">
            {ideas.map((i) => (
              <li key={i.id} className="glass-soft p-3">
                <p className="font-bold">💡 {i.text}</p>
                <p className="muted text-xs">{STATUS[i.status]} · {actorName(brain, i.by)} · <IdTag id={i.id} /></p>
                {i.leaves.length > 0 && <ul className="mt-2 space-y-1 pr-3 text-sm">{i.leaves.map((l) => <li key={l.id}>🍃 {l.text} <span className="muted text-xs">({actorName(brain, l.by)})</span></li>)}</ul>}
                <div className="mt-2">
                  <WriteForm ctx={ctx} type="idea" back="/agent/ideas" compact submit="افزودن برگ / Add leaf" hidden={{ id: i.id }}>
                    <TextArea name="text" label="برگ تازه برای همین ایده" en="New leaf for this idea" required rows={1} />
                  </WriteForm>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <Empty fa="هنوز ایده‌ای نیست." en="No ideas yet." />
        )}
      </Card>
    </AgentShell>
  );
}
