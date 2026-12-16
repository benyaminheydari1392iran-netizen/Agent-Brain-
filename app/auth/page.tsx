import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import AuthForm from "./AuthForm";

export const dynamic = "force-dynamic";

export default async function AuthPage({ searchParams }: { searchParams: Promise<{ mode?: string }> }) {
  if (await getSessionUser()) redirect("/dashboard");
  const { mode } = await searchParams;
  return <AuthForm initialMode={mode === "login" ? "login" : "signup"} />;
}
