import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import Dashboard from "@/components/dashboard/Dashboard";

export const dynamic = "force-dynamic";
export const metadata = { title: "داشبورد — مغز ایجنت‌ها" };

export default async function DashboardPage() {
  if (!(await getSessionUser())) redirect("/auth?mode=login");
  return <Dashboard />;
}
