"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { motion } from "framer-motion";
import { PersonCharacter } from "@/components/characters";

export default function AuthForm({ initialMode }: { initialMode: "login" | "signup" }) {
  const [mode, setMode] = useState(initialMode);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch(`/api/auth/${mode}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ username, password }) });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setError(data.error || "خطایی رخ داد.");
    router.push("/dashboard");
    router.refresh();
  };

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <motion.form onSubmit={submit} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="group glass w-full max-w-md p-7">
        <div className="mb-2 flex justify-center"><PersonCharacter className="h-32 w-32" /></div>
        <div className="mb-6 grid grid-cols-2 gap-1 rounded-2xl bg-white/40 p-1 dark:bg-white/5">
          {(["signup", "login"] as const).map((m) => (
            <button type="button" key={m} onClick={() => setMode(m)} className={`rounded-xl py-2 text-sm font-bold transition ${mode === m ? "bg-white shadow dark:bg-white/20" : "muted"}`}>
              {m === "signup" ? "ساخت حساب" : "ورود"}
            </button>
          ))}
        </div>
        <label className="mb-1 block text-sm font-bold">نام کاربری</label>
        <input className="input ltr mb-4" value={username} onChange={(e) => setUsername(e.target.value.toLowerCase())} placeholder="مثلاً benyamin" autoComplete="username" required />
        <label className="mb-1 block text-sm font-bold">رمز عبور</label>
        <input className="input ltr mb-2" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === "signup" ? "new-password" : "current-password"} required minLength={6} />
        <p className="muted mb-4 text-xs">نه ایمیل، نه شماره تلفن؛ فقط نام کاربری و رمز. رمزت را گم نکن، راه بازیابی ندارد.</p>
        {error && <p className="mb-3 rounded-xl bg-rose-500/15 px-3 py-2 text-sm text-rose-600 dark:text-rose-300">{error}</p>}
        <button className="btn-primary w-full !py-3" disabled={busy}>{busy ? "صبر کن..." : mode === "signup" ? "بسازیم! 🚀" : "ورود 🔓"}</button>
        <Link href="/" className="muted mt-4 block text-center text-xs hover:underline">بازگشت</Link>
      </motion.form>
    </main>
  );
}
