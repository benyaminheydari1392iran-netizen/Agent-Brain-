import { NextRequest } from "next/server";
import { verifyLogin } from "@/lib/brain";
import { createSession } from "@/lib/auth";
import { json } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const { username = "", password = "" } = await req.json().catch(() => ({}));
  const u = String(username).trim().toLowerCase();
  if (!u || !password || !(await verifyLogin(u, String(password))))
    return json({ error: "نام کاربری یا رمز عبور اشتباه است." }, 401);
  await createSession(u);
  return json({ ok: true });
}
