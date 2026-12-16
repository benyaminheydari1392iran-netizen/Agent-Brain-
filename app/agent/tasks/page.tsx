import { AgentShell, Card, Count, Empty, Field, flashOf, IdTag, Select, TextArea, WriteForm, type SP } from "@/components/agent/kit";
import { requireAgent } from "@/lib/agentSession";
import { actorName } from "@/lib/derive";
import { assigneeOptions, STATUS_OPTIONS } from "@/lib/agentForms";
import type { Task, TaskStatus } from "@/lib/types";
import { faNum, STATUS_LABEL, timeAgo } from "@/lib/utils";

export const dynamic = "force-dynamic";

const EMOJI: Record<TaskStatus, string> = { doing: "🔄", incomplete: "🧩", todo: "⬜", done: "✅" };

export default async function TasksPage(props: { searchParams: SP }) {
  const sp = await props.searchParams;
  const ctx = await requireAgent("کارها");
  const { brain, agent } = ctx;
  const name = (id?: string) => (id ? actorName(brain, id) : "کاربر");
  const mine = brain.tasks.filter((t) => t.agentId === agent.id && t.status !== "done");
  const order: TaskStatus[] = ["doing", "incomplete", "todo", "done"];

  const Row = ({ t }: { t: Task }) => (
    <li className="glass-soft flex flex-col gap-2 p-3 sm:flex-row sm:items-center">
      <span aria-hidden>{EMOJI[t.status]}</span>
      <span className="min-w-0 flex-1">
        <b>{t.title}</b>
        <span className="muted block text-xs">
          {STATUS_LABEL[t.status]} ({t.status}) · مسئول / owner: {name(t.agentId)} {t.status === "incomplete" && t.progress != null ? `· ${faNum(t.progress)}٪` : ""} {t.reason ? `· دلیل: ${t.reason}` : ""} · {timeAgo(t.updatedAt)} · <IdTag id={t.id} />
        </span>
      </span>
      <a href={`/agent/tasks/${t.id}`} className="btn-ghost btn-sm self-start !text-sm sm:self-center">{ctx.canWrite ? "✏️ به‌روزرسانی / Update" : "👀 جزئیات / Details"}</a>
    </li>
  );

  return (
    <AgentShell
      ctx={ctx}
      slug="tasks"
      flash={flashOf(sp)}
      introFa="کارهای کاربر و ایجنت‌ها. اول «کارهای باز من» را ببین و انجامشان بده. وقتی وضعیت کاری عوض شد، روی «به‌روزرسانی» بزن. کار تازه را با فرم پایین صفحه ثبت کن."
      introEn="Tasks of the user and the agents. Start with “My open tasks”. When a task changes, press Update. Add new tasks with the form at the bottom."
    >
      <Card title="📌 کارهای باز من" en="My open tasks">
        {mine.length ? <ul className="space-y-2">{mine.map((t) => <Row key={t.id} t={t} />)}</ul> : <Empty fa="کار بازی به تو سپرده نشده." en="No open tasks assigned to you." />}
      </Card>
      {order.map((st) => {
        const list = brain.tasks.filter((t) => t.status === st);
        return (
          <Card key={st} title={`${EMOJI[st]} ${STATUS_LABEL[st]}`} en={`${st} (${list.length})`}>
            {list.length ? <ul className="space-y-2">{list.slice(0, st === "done" ? 30 : 200).map((t) => <Row key={t.id} t={t} />)}</ul> : <Empty fa="خالی" en="empty" />}
          </Card>
        );
      })}
      <div id="new">
        <WriteForm ctx={ctx} type="task" back="/agent/tasks" title="ثبت کار تازه" en="New task" submit="ثبت کار / Save task">
          <Field name="title" label="عنوان کار" en="Title" required placeholder="مثلاً: نوشتن گزارش هفتگی" />
          <div className="grid gap-3 sm:grid-cols-2">
            <Select name="status" label="وضعیت" en="Status" options={STATUS_OPTIONS} defaultValue="todo" />
            <Select name="agent" label="مسئول" en="Owner" options={assigneeOptions(brain, agent)} />
            <Field name="progress" type="number" min={0} max={100} label="درصد پیشرفت (برای ناقص)" en="Progress % (for incomplete)" />
            <Field name="chat" label="شناسه‌ی گفتگوی مرتبط (اختیاری)" en="Related chat id (optional)" ltr />
          </div>
          <TextArea name="reason" label="دلیل / توضیح (اختیاری)" en="Reason / note (optional)" rows={2} />
        </WriteForm>
      </div>
      <p className="muted text-center text-xs">مجموع کارها / total: <Count n={brain.tasks.length} /></p>
    </AgentShell>
  );
}
