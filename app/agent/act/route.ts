import { NextRequest } from "next/server";
import { addLog, markAgentSeen } from "@/lib/brain";
import { agentWriteAs } from "@/lib/agentWrite";
import { AGENT_COOKIE, checkAgentToken } from "@/lib/agentSession";
import { backTo, crossSite, formParams, safeBack } from "@/lib/agentRoute";

export const dynamic = "force-dynamic";

/**
 * Every write form on the agent site posts here (plain HTML form, no JS needed).
 * Field names are the same as the GET link API (type, text, title, status, ...).
 * Replies with a 303 redirect back to the page with ?ok=… or ?err=….
 */
export async function POST(req: NextRequest) {
  const p = await formParams(req);
  const back = safeBack(p.back);
  if (crossSite(req)) return backTo(req, back, { err: "درخواست از سایت دیگر پذیرفته نمی‌شود." });
  const s = await checkAgentToken(req.cookies.get(AGENT_COOKIE)?.value);
  if (!s.ok) {
    const res = backTo(req, "/agent", { error: s.reason });
    if (s.reason !== "none") res.cookies.set(AGENT_COOKIE, "", { path: "/", maxAge: 0 });
    return res;
  }
  const type = (p.type || "").trim();

  if (type === "seen") {
    await markAgentSeen(s.username, s.agent.id);
    return backTo(req, back, { ok: "seen" });
  }

  if (s.agent.access !== "write") {
    await addLog(s.username, { agentId: s.agent.id, agentName: s.agent.name, action: "denied", detail: `تلاش برای نوشتن (${type || "?"}) از سایت ایجنت با کلید فقط‌خواندنی` });
    return backTo(req, back, { err: "این کلید فقط‌خواندنی است و اجازه‌ی نوشتن ندارد. / Read-only key: writing is not allowed." });
  }

  // checkboxes: unchecked boxes are simply missing; strip routing fields
  const { back: _b, name: _n, key: _k, ...params } = p;
  // empty optional fields should not count as "set"
  for (const k of Object.keys(params)) if (params[k] === "" && k !== "reason") delete params[k];
  try {
    const r = await agentWriteAs(s, params);
    if (r.status >= 300) return backTo(req, back, { err: r.text.replace(/^خطا ❌\s*/, "") });
    return backTo(req, back, { ok: type, id: r.id, dup: r.text.includes("تکراری") ? "1" : undefined });
  } catch (e) {
    console.error(e);
    return backTo(req, back, { err: "خطای سرور؛ دوباره بفرست. / Server error, please resubmit." });
  }
}
