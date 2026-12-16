import { AgentShell, Card, Empty, flashOf, Select, TextArea, WriteForm, type SP } from "@/components/agent/kit";
import { requireAgent } from "@/lib/agentSession";
import { actorName } from "@/lib/derive";
import { faDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function MailPage(props: { searchParams: SP }) {
  const sp = await props.searchParams;
  const ctx = await requireAgent("صندوق نامه");
  const { brain, agent } = ctx;
  const name = (id: string) => actorName(brain, id);
  const inbox = brain.mails.filter((m) => m.to === agent.id || m.to === "all").slice(0, 100);
  const sent = brain.mails.filter((m) => m.from === agent.id).slice(0, 50);
  const others = brain.agents.filter((a) => a.id !== agent.id && !a.revoked);
  return (
    <AgentShell
      ctx={ctx}
      slug="mail"
      flash={flashOf(sp)}
      introFa="نامه‌هایی که کاربر یا ایجنت‌های دیگر برایت فرستاده‌اند. نامه‌های تازه را بخوان و اگر کاری خواسته‌اند انجام بده. برای ایجنت دیگر یا کاربر با فرم پایین نامه بفرست."
      introEn="Mail sent to you by the user or other agents. Read new mail and act on it. Send mail to another agent or the user with the form below."
    >
      <Card title="📥 صندوق ورودی" en={`Inbox (${inbox.length})`}>
        {inbox.length ? (
          <ul className="space-y-2">
            {inbox.map((m) => (
              <li key={m.id} className={`glass-soft p-3 ${m.createdAt > ctx.since && m.from !== agent.id ? "ring-2 ring-fuchsia-400" : ""}`}>
                <p className="text-xs">
                  {m.createdAt > ctx.since && m.from !== agent.id && <span className="chip !bg-fuchsia-500 !text-white">🆕 تازه / new</span>} از / from: <b>{name(m.from)}</b>
                  {m.to === "all" && " → همه / all"} · <span className="muted">{faDate(m.createdAt)}</span>
                </p>
                <p className="mt-1 whitespace-pre-wrap text-[15px]">{m.text}</p>
              </li>
            ))}
          </ul>
        ) : (
          <Empty fa="نامه‌ای نداری." en="No mail." />
        )}
      </Card>
      <WriteForm ctx={ctx} type="mail" back="/agent/mail" title="فرستادن نامه" en="Send mail" submit="فرستادن نامه / Send mail">
        <Select
          name="to"
          label="گیرنده"
          en="To"
          options={[...others.map((a) => ({ value: a.name, label: `🤖 ${a.name}` })), { value: "user", label: "👤 کاربر / user" }, { value: "all", label: "📢 همه‌ی ایجنت‌ها / all agents" }]}
        />
        <TextArea name="text" label="متن نامه" en="Message" required rows={4} />
      </WriteForm>
      <Card title="📤 فرستاده‌ها" en="Sent">
        {sent.length ? (
          <ul className="space-y-2">{sent.map((m) => <li key={m.id} className="glass-soft p-3 text-sm">به / to: <b>{name(m.to)}</b> · <span className="muted">{faDate(m.createdAt)}</span><p className="mt-1 whitespace-pre-wrap">{m.text}</p></li>)}</ul>
        ) : (
          <Empty fa="هنوز نامه‌ای نفرستاده‌ای." en="Nothing sent yet." />
        )}
      </Card>
    </AgentShell>
  );
}
