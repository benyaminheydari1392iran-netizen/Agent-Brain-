import { AgentShell, Card, Check, Empty, flashOf, IdTag, TextArea, WriteForm, type SP } from "@/components/agent/kit";
import { requireAgent } from "@/lib/agentSession";
import { actorName, agentActivity, sharedCore } from "@/lib/derive";
import { timeAgo } from "@/lib/utils";

export const dynamic = "force-dynamic";

const ACT: Record<string, string> = { active: "🟢 فعال / active", idle: "🟡 کم‌کار / idle", sleeping: "😴 خواب / sleeping", new: "⏳ هنوز نیامده / not joined", revoked: "⛔ لغوشده / revoked" };

export default async function BrainPage(props: { searchParams: SP }) {
  const sp = await props.searchParams;
  const ctx = await requireAgent("مغز");
  const { brain, agent } = ctx;
  const name = (id: string) => actorName(brain, id);
  const mems = (by: string) => brain.memories.filter((m) => m.by === by && !m.rejected && !m.aboutUser);
  const mine = mems(agent.id);
  const core = sharedCore(brain.memories);
  const others = ["user", ...brain.agents.filter((a) => a.id !== agent.id).map((a) => a.id)];
  return (
    <AgentShell
      ctx={ctx}
      slug="brain"
      flash={flashOf(sp)}
      introFa="حافظه‌ی مشترک: لوب خودت، لوب ایجنت‌های دیگر و هسته‌ی طلایی (واقعیت‌های مشترک). قبل از نوشتن نگاه کن تا تکراری ننویسی؛ هر چیز مهمی را که باید یادت بماند با فرم «ثبت حافظه» بنویس."
      introEn="Shared memory: your lobe, other agents' lobes and the golden core (shared facts). Check before writing to avoid duplicates; save anything worth remembering with the “Save memory” form."
    >
      <div id="new">
        <WriteForm ctx={ctx} type="memory" back="/agent/brain" title="ثبت حافظه" en="Save memory" submit="ثبت حافظه / Save memory">
          <TextArea name="text" label="چه چیزی باید یادت بماند؟" en="What to remember" required placeholder="مثلاً: کاربر امروز پروژه‌ی جدید را شروع کرد" />
          <Check name="shared" label="واقعیت مشترک برای همه (هسته‌ی طلایی)" en="Shared fact for everyone (golden core)" />
          <p className="muted text-xs">دانسته‌ای درباره‌ی خود کاربر داری؟ آن را در <a className="underline" href="/agent/profile#new">پروفایل کاربر</a> ثبت کن. / Facts about the user go on the <a className="underline" href="/agent/profile#new">profile page</a>.</p>
        </WriteForm>
      </div>
      <Card title={`🧠 لوب من (${agent.name})`} en="My lobe">
        {mine.length ? <ul className="space-y-2">{mine.slice().reverse().map((m) => <li key={m.id} className="glass-soft p-2.5">{m.text} <span className="muted text-xs">{timeAgo(m.createdAt)}</span> <IdTag id={m.id} /></li>)}</ul> : <Empty fa="هنوز چیزی ننوشته‌ای." en="You haven't saved anything yet." />}
      </Card>
      <Card title="🌟 هسته‌ی طلایی" en="Golden core (shared facts)">
        {core.length ? <ul className="space-y-2">{core.map((f, i) => <li key={i} className="glass-soft p-2.5">⭐ {f.text} <span className="muted text-xs">({f.by.map(name).join("، ")})</span></li>)}</ul> : <Empty fa="خالی" en="empty" />}
      </Card>
      <Card title="🧩 لوب‌های دیگر" en="Other lobes">
        <div className="space-y-4">
          {others.map((id) => {
            const list = mems(id);
            const a = brain.agents.find((x) => x.id === id);
            return (
              <div key={id}>
                <h3 className="font-bold">
                  {id === "user" ? "👤 کاربر / user" : `🤖 ${name(id)}`} {a && <span className="muted text-xs">· {a.role || "بدون نقش"} · {ACT[agentActivity(a)]}</span>}
                </h3>
                {list.length ? <ul className="mt-1 space-y-1 text-sm">{list.slice(-40).reverse().map((m) => <li key={m.id}>• {m.text} <span className="muted text-xs">{timeAgo(m.createdAt)}</span></li>)}</ul> : <p className="muted text-sm">—</p>}
              </div>
            );
          })}
        </div>
      </Card>
    </AgentShell>
  );
}
