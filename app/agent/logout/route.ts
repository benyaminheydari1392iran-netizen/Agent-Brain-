import { NextRequest } from "next/server";
import { AGENT_COOKIE } from "@/lib/agentSession";
import { backTo } from "@/lib/agentRoute";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const res = backTo(req, "/agent", { bye: "1" });
  res.cookies.set(AGENT_COOKIE, "", { path: "/", maxAge: 0 });
  return res;
}
export const GET = POST;
