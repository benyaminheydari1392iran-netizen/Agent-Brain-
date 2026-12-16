import { NextRequest } from "next/server";
import { agentWrite } from "@/lib/agentWrite";
import { CORS_PREFLIGHT, json, readParams, text } from "@/lib/http";

export const dynamic = "force-dynamic";

async function handle(req: NextRequest) {
  const p = await readParams(req);
  try {
    const r = await agentWrite(p);
    return p.format === "json" ? json({ ok: r.status < 300, id: r.id, message: r.text }, r.status) : text(r.text, r.status);
  } catch (e) {
    console.error(e);
    return text("خطا ❌ خطای سرور، دوباره تلاش کن.", 500);
  }
}

export const GET = handle;
export const POST = handle;
export const OPTIONS = CORS_PREFLIGHT;
