import { NextRequest } from "next/server";
import { accountExists, createAccount } from "@/lib/brain";
import { assertAuthConfigured, createSession } from "@/lib/auth";
import { json } from "@/lib/http";
import { isValidUsername } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    assertAuthConfigured();
  } catch {
    return json({ error: "سرور پیکربندی نشده: متغیر AUTH_SECRET تنظیم نشده است." }, 500);
  }
  const { username = "", password = "" } = await req.json().catch(() => ({}));
  const u = String(username).trim().toLowerCase();
  if (!isValidUsername(u)) return json({ error: "نام کاربری باید ۳ تا ۲۴ حرف انگلیسی کوچک، عدد یا _ باشد." }, 400);
  if (String(password).length < 6) return json({ error: "رمز عبور حداقل ۶ کاراکتر باشد." }, 400);
  if (await accountExists(u)) return json({ error: "این نام کاربری قبلاً گرفته شده." }, 409);
  await createAccount(u, String(password));
  await createSession(u);
  return json({ ok: true });
}
