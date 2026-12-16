"use client";
import { useEffect, useState } from "react";

export default function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => setDark(document.documentElement.classList.contains("dark")), []);
  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("ab-theme", next ? "dark" : "light");
    } catch {}
  };
  return (
    <button onClick={toggle} className="btn-ghost btn-sm !rounded-full !px-3" title={dark ? "حالت روز" : "حالت شب"} aria-label="تغییر حالت روز و شب">
      <span className="text-base">{dark ? "🌙" : "☀️"}</span>
      <span className="hidden sm:inline">{dark ? "شب" : "روز"}</span>
    </button>
  );
}
