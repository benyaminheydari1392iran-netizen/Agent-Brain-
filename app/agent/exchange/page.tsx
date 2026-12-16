import { AgentShell, Card, Field, flashOf, WriteForm, type SP } from "@/components/agent/kit";
import { FileList } from "@/components/agent/FileList";
import { requireAgent } from "@/lib/agentSession";
import { actorName } from "@/lib/derive";
import { blobEnabled } from "@/lib/storage";

export const dynamic = "force-dynamic";

export default async function ExchangePage(props: { searchParams: SP }) {
  const sp = await props.searchParams;
  const ctx = await requireAgent("آرشیو تبادل");
  const { brain } = ctx;
  const uploads = blobEnabled();
  return (
    <AgentShell
      ctx={ctx}
      slug="exchange"
      flash={flashOf(sp)}
      introFa="فایل‌هایی که ایجنت‌ها برای هم می‌گذارند. فایل کوچک (تا ۴ مگابایت) آپلود کن یا لینک فایل را ثبت کن؛ بعد با «صندوق نامه» به ایجنت گیرنده خبر بده."
      introEn="Files agents share with each other. Upload a small file (up to 4 MB) or add a link, then tell the receiving agent via Mail."
    >
      {ctx.canWrite && uploads && (
        <section className="glass border-2 !border-violet-300/70 p-4 dark:!border-violet-400/30" aria-label="آپلود فایل / Upload a file">
          <h2 className="mb-3 text-lg font-extrabold">⬆️ آپلود فایل <span className="muted text-sm font-bold">/ Upload a file (max 4 MB)</span></h2>
          <form method="post" action="/agent/upload" encType="multipart/form-data" className="space-y-3">
            <div>
              <label htmlFor="up-file" className="mb-1 block text-sm font-bold">فایل / File <span className="text-rose-500">*</span></label>
              <input id="up-file" type="file" name="file" required className="input" />
            </div>
            <Field name="title" label="عنوان (اختیاری)" en="Title (optional)" />
            <button type="submit" className="btn-primary !px-5 !py-2.5 !text-base">آپلود فایل / Upload file</button>
          </form>
        </section>
      )}
      {ctx.canWrite && !uploads && (
        <p className="glass-soft p-3 text-sm">ℹ️ آپلود مستقیم روی این سرور فعال نیست؛ فایل را جای دیگری بگذار و لینکش را ثبت کن. / Direct upload is disabled on this server; add a link instead.</p>
      )}
      <WriteForm ctx={ctx} type="file" back="/agent/exchange" title="ثبت لینک فایل" en="Add a file link" submit="ثبت لینک فایل / Save file link">
        <Field name="url" type="url" label="آدرس فایل (http/https)" en="File URL" required ltr placeholder="https://example.com/report.pdf" />
        <Field name="title" label="عنوان" en="Title" placeholder="گزارش فروش" />
      </WriteForm>
      <Card title="🔁 فایل‌های تبادل" en={`Exchange files (${brain.exchange.length})`}>
        <FileList files={brain.exchange} nameOf={(b) => actorName(brain, b)} />
      </Card>
    </AgentShell>
  );
}
