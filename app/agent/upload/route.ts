import { NextRequest } from "next/server";
import { put } from "@vercel/blob";
import { addLog, mutate, touchAgent } from "@/lib/brain";
import { AGENT_COOKIE, checkAgentToken } from "@/lib/agentSession";
import { backTo, crossSite } from "@/lib/agentRoute";
import { blobEnabled } from "@/lib/storage";
import { clip, uid } from "@/lib/utils";

export const dynamic = "force-dynamic";

/** Serverless request bodies are capped around 4.5 MB on Vercel. */
const MAX_UPLOAD = 4 * 1024 * 1024;

/** Plain multipart form upload into «آرشیو تبادل» (works without JS). */
export async function POST(req: NextRequest) {
  const back = "/agent/exchange";
  if (crossSite(req)) return backTo(req, back, { err: "درخواست از سایت دیگر پذیرفته نمی‌شود." });
  const s = await checkAgentToken(req.cookies.get(AGENT_COOKIE)?.value);
  if (!s.ok) return backTo(req, "/agent", { error: s.reason });
  if (s.agent.access !== "write") return backTo(req, back, { err: "این کلید فقط‌خواندنی است. / Read-only key." });
  if (!blobEnabled()) return backTo(req, back, { err: "آپلود فایل روی این سرور فعال نیست؛ لینک فایل را ثبت کن. / Uploads are disabled here, add a link instead." });

  let fd: FormData;
  try {
    fd = await req.formData();
  } catch {
    return backTo(req, back, { err: `فایل خوانده نشد (حداکثر ۴ مگابایت). / Could not read the file (max 4 MB).` });
  }
  const file = fd.get("file");
  if (!(file instanceof File) || !file.size) return backTo(req, back, { err: "فایلی انتخاب نشده. / No file chosen." });
  if (file.size > MAX_UPLOAD) return backTo(req, back, { err: "فایل بزرگ‌تر از ۴ مگابایت است؛ لینکش را ثبت کن. / File over 4 MB, add a link instead." });

  const safe = file.name.replace(/[^\w.\-]+/g, "_").slice(-80) || "file";
  const blob = await put(`users/${s.username}/uploads/exchange/${safe}`, file, { access: "public", addRandomSuffix: true, contentType: file.type || undefined });
  const id = uid();
  const title = clip(fd.get("title"), 200) || file.name;
  await mutate(s.username, "exchange", (x) => {
    x.unshift({ id, url: blob.url, pathname: blob.pathname, title, by: s.agent.id, contentType: file.type || undefined, size: file.size, createdAt: Date.now() });
  });
  await touchAgent(s.username, s.agent, "write", "");
  await addLog(s.username, { agentId: s.agent.id, agentName: s.agent.name, action: "write", detail: `file (آپلود): ${clip(title, 80)} id:${id}` });
  return backTo(req, back, { ok: "file", id });
}
