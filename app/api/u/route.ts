import { NextRequest } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { loadBrain } from "@/lib/brain";
import { OpError, runUserOp } from "@/lib/userOps";
import { json } from "@/lib/http";
import { blobEnabled } from "@/lib/storage";

export const dynamic = "force-dynamic";

/** Full brain for the dashboard. */
export async function GET() {
  const u = await getSessionUser();
  if (!u) return json({ error: "unauthorized" }, 401);
  const brain = await loadBrain(u);
  return json({ username: u, brain, uploads: blobEnabled() });
}

/** Dashboard mutations: { op: "task.update", ...args } */
export async function POST(req: NextRequest) {
  const u = await getSessionUser();
  if (!u) return json({ error: "unauthorized" }, 401);
  const body = await req.json().catch(() => null);
  if (!body || typeof body.op !== "string") return json({ error: "bad request" }, 400);
  try {
    const result = await runUserOp(u, body.op, body);
    return json({ ok: true, result: result ?? null });
  } catch (e) {
    if (e instanceof OpError) return json({ error: e.message }, 400);
    console.error(e);
    return json({ error: "خطای سرور" }, 500);
  }
}
