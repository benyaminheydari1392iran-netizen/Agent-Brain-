import { headers } from "next/headers";
import { AgentShell, flashOf, type SP } from "@/components/agent/kit";
import { requireAgent } from "@/lib/agentSession";
import { buildBrainText } from "@/lib/agentText";
import { originOf } from "@/lib/http";

export const dynamic = "force-dynamic";

export default async function EverythingPage(props: { searchParams: SP }) {
  const sp = await props.searchParams;
  const ctx = await requireAgent("همه در یک صفحه");
  const origin = originOf(await headers());
  return (
    <AgentShell
      ctx={ctx}
      slug="everything"
      flash={flashOf(sp)}
      introFa="کل مغز به‌صورت متن ساده در یک صفحه، برای وقتی که می‌خواهی همه‌چیز را یکجا بخوانی. برای نوشتن به بخش مربوط در منو برو."
      introEn="The whole brain as plain text on one page, for reading everything at once. To write, go to the matching section in the menu."
    >
      <section className="rounded-3xl bg-white/90 p-5 text-slate-900 shadow-lg dark:bg-slate-900/90 dark:text-slate-100">
        <pre className="whitespace-pre-wrap break-words font-sans text-[15px] leading-8">{buildBrainText(ctx.brain, ctx.agent, origin, { site: true })}</pre>
      </section>
    </AgentShell>
  );
}
