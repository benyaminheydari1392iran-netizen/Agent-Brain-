import "server-only";
import { NextRequest, NextResponse } from "next/server";

/** Only allow redirects back into the agent site. */
export function safeBack(v: unknown, fallback = "/agent"): string {
  const s = typeof v === "string" ? v : "";
  return /^\/agent(\/[\w\-/]*)?$/.test(s.split("?")[0]) ? s.split("?")[0] : fallback;
}

/** 303 redirect (POST → GET) to an agent page with flash params. */
export function backTo(req: NextRequest, path: string, params: Record<string, string | undefined> = {}) {
  const url = new URL(path, req.nextUrl.origin);
  for (const [k, v] of Object.entries(params)) if (v) url.searchParams.set(k, v);
  return NextResponse.redirect(url, 303);
}

/** Reject cross-site form posts (defence in depth on top of SameSite=Lax). */
export function crossSite(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  if (!origin || origin === "null") return false;
  try {
    const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
    return new URL(origin).host !== host;
  } catch {
    return true;
  }
}

export async function formParams(req: NextRequest): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  const ct = req.headers.get("content-type") || "";
  try {
    if (ct.includes("application/json")) {
      const body = await req.json();
      for (const [k, v] of Object.entries(body || {})) if (v != null) out[k] = String(v);
    } else {
      const fd = await req.formData();
      fd.forEach((v, k) => typeof v === "string" && (out[k] = v));
    }
  } catch {
    /* empty body */
  }
  return out;
}
