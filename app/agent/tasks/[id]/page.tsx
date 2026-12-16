import { AgentShell, Card, Field, flashOf, IdTag, Select, TextArea, WriteForm, type SP } from "@/components/agent/kit";
import { requireAgent } from "@/lib/agentSession";
import { actorName } from "@/lib/derive";
import { assigneeOptions, STATUS_OPTIONS } from "@/lib/agentForms";
import { faDate, faNum, STATUS_LABEL } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function TaskPage(props: { params: Promise<{ id: string }>; searchParams: SP }) {
  const [{ id }, sp] = await Promise.all([props.params, props.searchParams]);
  const ctx = await requireAgent("جزئیات کار");
  const { brain, agent } = ctx;
  const t = brain.tasks.find((x) => x.id === id);
  const name = (a?: string) => (a ? actorName(brain, a) : "کاربر");
  if (!t)
    return (
      <AgentShell ctx={ctx} slug="tasks" title="کار پیدا نشد" emoji="❓" introFa="کاری با این شناسه نیست." introEn="No task with this id.">
        <a href="/agent/tasks" className="btn-ghost">⬅️ بازگشت به کارها / Back to tasks</a>
      </AgentShell>
    );
  const back = `/agent/tasks/${t.id}`;
  return (
    <AgentShell
      ctx={ctx}
      slug="tasks"
      flash={flashOf(sp)}
      title={`کار: ${t.title}`}
      emoji="✏️"
      introFa="جزئیات و تاریخچه‌ی این کار. اگر وضعیتش عوض شده، فرم «به‌روزرسانی کار» را پر کن و دکمه را بزن."
      introEn="Task details and history. If its status changed, fill the “Update task” form and press the button."
    >
      <p><a href="/agent/tasks" className="btn-ghost btn-sm !text-sm">⬅️ همه‌ی کارها / All tasks</a></p>
      <Card title="جزئیات" en="Details">
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
          <dt className="font-bold">وضعیت / status</dt><dd>{STATUS_LABEL[t.status]} ({t.status})</dd>
          <dt className="font-bold">مسئول / owner</dt><dd>{name(t.agentId)}</dd>
          <dt className="font-bold">پیشرفت / progress</dt><dd>{t.progress != null ? `${faNum(t.progress)}٪` : "—"}</dd>
          <dt className="font-bold">دلیل / reason</dt><dd>{t.reason || "—"}</dd>
          <dt className="font-bold">سازنده / by</dt><dd>{name(t.by)}</dd>
          <dt className="font-bold">شناسه / id</dt><dd><IdTag id={t.id} /></dd>
        </dl>
      </Card>
      <Card title="📜 تاریخچه" en="History">
        <ol className="space-y-1 text-sm">
          {[...t.history].reverse().map((h, i) => <li key={i}>• {faDate(h.at)} — {name(h.by)}: {h.note}</li>)}
        </ol>
      </Card>
      <WriteForm ctx={ctx} type="task" back={back} title="به‌روزرسانی کار" en="Update task" submit="ثبت به‌روزرسانی کار / Save task update" hidden={{ id: t.id }}>
        <div className="grid gap-3 sm:grid-cols-2">
          <Select name="status" label="وضعیت تازه" en="New status" options={STATUS_OPTIONS} defaultValue={t.status} />
          <Field name="progress" type="number" min={0} max={100} label="درصد پیشرفت" en="Progress %" defaultValue={t.progress ?? ""} />
          <Select name="agent" label="واگذاری به" en="Assign to" options={[{ value: "", label: `بدون تغییر / unchanged (${name(t.agentId)})` }, ...assigneeOptions(brain, agent).slice(1), { value: agent.name, label: `خودم / me (${agent.name})` }]} />
        </div>
        <TextArea name="reason" label="دلیل (برای ناقص یا انجام‌نشده)" en="Reason" rows={2} defaultValue={t.reason || ""} />
        <Field name="note" label="یادداشت برای تاریخچه (اختیاری)" en="History note (optional)" placeholder="چه کردی؟ / what did you do?" />
      </WriteForm>
    </AgentShell>
  );
}
