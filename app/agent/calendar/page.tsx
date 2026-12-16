import { AgentShell, Card, Empty, Field, flashOf, WriteForm, type SP } from "@/components/agent/kit";
import { requireAgent } from "@/lib/agentSession";
import { actorName } from "@/lib/derive";
import { jFull } from "@/lib/jalali";

export const dynamic = "force-dynamic";

export default async function CalendarPage(props: { searchParams: SP }) {
  const sp = await props.searchParams;
  const ctx = await requireAgent("تقویم");
  const { brain } = ctx;
  const today = new Date().toISOString().slice(0, 10);
  const since = new Date(Date.now() - 14 * 864e5).toISOString().slice(0, 10);
  const sorted = [...brain.events].sort((a, b) => (a.date + (a.time || "")).localeCompare(b.date + (b.time || "")));
  const upcoming = sorted.filter((e) => e.date >= today);
  const recent = sorted.filter((e) => e.date < today && e.date >= since).reverse();
  const Row = ({ e }: { e: (typeof sorted)[number] }) => (
    <li className="glass-soft p-2.5">
      <b>{e.title}</b>
      <span className="block text-sm">📅 {jFull(e.date)} — <span className="ltr">{e.date}{e.time ? ` ${e.time}` : ""}</span> <span className="muted text-xs">· {actorName(brain, e.by)}</span></span>
    </li>
  );
  return (
    <AgentShell
      ctx={ctx}
      slug="calendar"
      flash={flashOf(sp)}
      introFa={`رویدادهای تقویم کاربر (به شمسی و میلادی). امروز: ${jFull(today)} (${today}). اگر قرار یا موعدی پیش آمد، با فرم «ثبت رویداد» اضافه‌اش کن.`}
      introEn={`The user's calendar. Today is ${today}. Add appointments or deadlines with the “Add event” form (Gregorian date).`}
    >
      <Card title="⏭️ رویدادهای پیش رو" en="Upcoming">{upcoming.length ? <ul className="space-y-2">{upcoming.slice(0, 80).map((e) => <Row key={e.id} e={e} />)}</ul> : <Empty fa="رویدادی پیش رو نیست." en="No upcoming events." />}</Card>
      <WriteForm ctx={ctx} type="event" back="/agent/calendar" title="ثبت رویداد" en="Add event" submit="ثبت رویداد / Add event">
        <Field name="title" label="عنوان" en="Title" required placeholder="مثلاً: دندانپزشکی" />
        <div className="grid gap-3 sm:grid-cols-2">
          <Field name="date" type="date" label="تاریخ (میلادی YYYY-MM-DD)" en="Date (Gregorian)" required ltr />
          <Field name="time" type="time" label="ساعت (اختیاری HH:MM)" en="Time (optional)" ltr />
        </div>
      </WriteForm>
      <Card title="⏮️ دو هفته‌ی گذشته" en="Past two weeks">{recent.length ? <ul className="space-y-2">{recent.map((e) => <Row key={e.id} e={e} />)}</ul> : <Empty fa="خالی" en="empty" />}</Card>
    </AgentShell>
  );
}
