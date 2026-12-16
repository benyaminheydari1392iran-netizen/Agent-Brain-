"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { CopyBuddy } from "./characters";

/** Collapsible frosted-glass card. Open by default on desktop, collapsed on mobile. */
export function Panel({
  title,
  emoji,
  children,
  actions,
  className = "",
  defaultOpenMobile = false,
  badge,
}: {
  title: string;
  emoji: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
  defaultOpenMobile?: boolean;
  badge?: React.ReactNode;
}) {
  const [open, setOpen] = useState(true);
  useEffect(() => {
    if (window.innerWidth < 1024 && !defaultOpenMobile) setOpen(false);
  }, [defaultOpenMobile]);
  return (
    <motion.section layout initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className={`glass p-4 ${className}`}>
      <header className="flex items-center gap-2">
        <button onClick={() => setOpen((o) => !o)} className="flex flex-1 items-center gap-2 text-right" aria-expanded={open}>
          <span className="grid h-9 w-9 place-items-center rounded-2xl bg-white/70 text-lg shadow-sm dark:bg-white/10">{emoji}</span>
          <h2 className="text-base font-extrabold">{title}</h2>
          {badge}
          <motion.span animate={{ rotate: open ? 0 : 90 }} className="muted mr-auto text-xs">▼</motion.span>
        </button>
        {open && actions}
      </header>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="pt-3">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}

export function CopyButton({ text, label = "کپی", className = "" }: { text: string; label?: string; className?: string }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setDone(true);
    setTimeout(() => setDone(false), 1600);
  };
  return (
    <span className="relative inline-flex">
      <AnimatePresence>{done && <CopyBuddy />}</AnimatePresence>
      <button onClick={copy} className={`btn-ghost btn-sm ${className}`}>
        {done ? "✅" : "📋"} {label}
      </button>
    </span>
  );
}

/** Renders overlays at <body> level so transformed / blurred parents can't trap `position: fixed`. */
function Portal({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted ? createPortal(children, document.body) : null;
}

function useEscape(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
}

/** Side drawer (slides from the left in RTL layout so it sits away from the content start). */
export function Drawer({ open, onClose, children }: { open: boolean; onClose: () => void; children: React.ReactNode }) {
  useEscape(open, onClose);
  return (
    <Portal>
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="fixed inset-0 z-40 bg-black/20 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.aside
            className="glass scroll-thin fixed inset-y-2 left-2 z-50 w-[min(440px,calc(100vw-16px))] overflow-y-auto !rounded-3xl p-5"
            initial={{ x: -480 }}
            animate={{ x: 0 }}
            exit={{ x: -480 }}
            transition={{ type: "spring", damping: 26, stiffness: 240 }}
          >
            <button onClick={onClose} className="btn-ghost btn-sm absolute left-3 top-3 !rounded-full">✕</button>
            {children}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
    </Portal>
  );
}

export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  useEscape(open, onClose);
  return (
    <Portal>
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 grid place-items-center bg-black/25 p-3 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div
            className="glass scroll-thin max-h-[90vh] w-full max-w-lg overflow-y-auto p-5"
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-lg font-extrabold">{title}</h3>
              <button onClick={onClose} className="btn-ghost btn-sm !rounded-full">✕</button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
    </Portal>
  );
}

/** Inline editable text: click to edit, Enter to save. */
export function Editable({ value, onSave, placeholder, className = "", multiline = false }: { value: string; onSave: (v: string) => void; placeholder?: string; className?: string; multiline?: boolean }) {
  const [editing, setEditing] = useState(false);
  const [v, setV] = useState(value);
  useEffect(() => setV(value), [value]);
  if (!editing)
    return (
      <button onClick={() => setEditing(true)} className={`text-right hover:underline decoration-dotted ${className}`} title="برای ویرایش کلیک کن">
        {value || <span className="muted">{placeholder || "—"}</span>}
      </button>
    );
  const save = () => {
    setEditing(false);
    if (v !== value) onSave(v);
  };
  return multiline ? (
    <textarea autoFocus className="input" value={v} onChange={(e) => setV(e.target.value)} onBlur={save} rows={3} />
  ) : (
    <input autoFocus className="input !py-1" value={v} onChange={(e) => setV(e.target.value)} onBlur={save} onKeyDown={(e) => e.key === "Enter" && save()} placeholder={placeholder} />
  );
}
