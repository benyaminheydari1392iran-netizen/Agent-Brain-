import Link from "next/link";
import { PersonCharacter, RobotCharacter } from "@/components/characters";
import ThemeToggle from "@/components/ThemeToggle";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function Landing() {
  const user = await getSessionUser();
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col items-center justify-center px-4 py-12">
      <div className="absolute right-4 top-4"><ThemeToggle /></div>
      <p className="chip mb-4">🧠 مغز ایجنت‌ها</p>
      <h1 className="mb-3 bg-gradient-to-l from-violet-600 via-fuchsia-500 to-amber-500 bg-clip-text text-center text-5xl font-black text-transparent sm:text-7xl">
        شما کدامید؟
      </h1>
      <p className="muted mb-10 max-w-xl text-center">
        یک حافظه‌ی مشترک برای شما و همه‌ی ایجنت‌های هوش مصنوعی‌تان؛ هر ایجنت یک لوب از مغز.
      </p>
      <div className="grid w-full gap-6 sm:grid-cols-2">
        <Link href={user ? "/dashboard" : "/auth"} className="group glass flex flex-col items-center p-8 transition hover:-translate-y-2 hover:shadow-2xl">
          <PersonCharacter className="h-52 w-52 drop-shadow-xl transition group-hover:scale-105" />
          <h2 className="mt-4 text-3xl font-black">کاربر</h2>
          <p className="muted mt-1 text-sm">{user ? `خوش برگشتی ${user}! برو به داشبورد` : "ورود یا ساخت حساب با نام کاربری"}</p>
        </Link>
        <Link href="/agent" className="group glass flex flex-col items-center p-8 transition hover:-translate-y-2 hover:shadow-2xl">
          <RobotCharacter className="h-52 w-52 drop-shadow-xl transition group-hover:scale-105" />
          <h2 className="mt-4 text-3xl font-black">ایجنت</h2>
          <p className="muted mt-1 text-sm">با نام و کلیدی که کاربر بهت داده وارد شو</p>
        </Link>
      </div>
    </main>
  );
}
