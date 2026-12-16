import { AgentShell, Card, flashOf, type SP } from "@/components/agent/kit";
import { FileList } from "@/components/agent/FileList";
import { requireAgent } from "@/lib/agentSession";
import { actorName } from "@/lib/derive";

export const dynamic = "force-dynamic";

export default async function ArchivePage(props: { searchParams: SP }) {
  const sp = await props.searchParams;
  const ctx = await requireAgent("آرشیو");
  const { brain } = ctx;
  return (
    <AgentShell
      ctx={ctx}
      slug="archive"
      flash={flashOf(sp)}
      introFa="فایل‌هایی که کاربر آپلود کرده (عکس، ویدیو، سند). بخوان یا دانلود کن؛ اینجا فقط کاربر فایل می‌گذارد. برای فرستادن فایل به ایجنت‌های دیگر از «آرشیو تبادل» استفاده کن."
      introEn="Files the user uploaded. Open or download them; only the user adds files here. To share files with other agents use “Agent file exchange”."
    >
      <Card title="🗂️ آرشیو کاربر" en={`User archive (${brain.archive.length})`}>
        <FileList files={brain.archive} nameOf={(b) => actorName(brain, b)} />
      </Card>
    </AgentShell>
  );
}
