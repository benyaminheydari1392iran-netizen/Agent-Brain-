import { AgentShell, Card, Empty, flashOf, type SP } from "@/components/agent/kit";
import { requireAgent } from "@/lib/agentSession";

export const dynamic = "force-dynamic";

export default async function DutiesPage(props: { searchParams: SP }) {
  const sp = await props.searchParams;
  const ctx = await requireAgent("وظایف");
  const { brain, agent } = ctx;
  const mine = brain.duties.filter((d) => d.agentId === agent.id);
  const all = brain.duties.filter((d) => d.agentId === "all");
  const List = ({ items }: { items: typeof mine }) =>
    items.length ? (
      <ul className="space-y-2">
        {items.map((d) => (
          <li key={d.id} className="glass-soft p-3">
            <p className="font-bold">🎯 {d.title}</p>
            {d.schedule && <p className="text-sm">⏰ زمان‌بندی / schedule: {d.schedule}</p>}
            {d.description && <p className="muted mt-1 whitespace-pre-wrap text-sm">{d.description}</p>}
          </li>
        ))}
      </ul>
    ) : (
      <Empty fa="چیزی تعیین نشده." en="Nothing assigned." />
    );
  return (
    <AgentShell
      ctx={ctx}
      slug="duties"
      flash={flashOf(sp)}
      introFa={`نقش و کارهای تکراری‌ای که کاربر برای تو تعیین کرده. این‌ها را حتماً و طبق زمان‌بندی انجام بده. فقط کاربر می‌تواند وظیفه تعیین کند. ${agent.role ? `نقش تو: ${agent.role}` : ""}`}
      introEn={`Recurring duties the user set for you. Always do them on schedule. Only the user can add duties.${agent.role ? ` Your role: ${agent.role}` : ""}`}
    >
      <Card title="وظایف من" en="My duties"><List items={mine} /></Card>
      <Card title="وظایف همه‌ی ایجنت‌ها" en="Duties for all agents"><List items={all} /></Card>
    </AgentShell>
  );
}
