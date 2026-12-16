"use client";
import { useRef, useState } from "react";
import { upload } from "@vercel/blob/client";
import { motion } from "framer-motion";
import { useDash } from "./context";
import { Panel, EmptyStateWrap, CopyButton } from "./shared";
import { ActorChip } from "./AgentPicker";
import { faNum, timeAgo } from "@/lib/utils";
import type { FileItem } from "@/lib/types";

function kindOf(f: FileItem) {
  const t = f.contentType || "";
  const u = f.url.toLowerCase();
  if (t.startsWith("image/") || /\.(png|jpe?g|gif|webp|svg|avif)(\?|$)/.test(u)) return "image";
  if (t.startsWith("video/") || /\.(mp4|webm|mov|m4v)(\?|$)/.test(u)) return "video";
  if (t.startsWith("audio/") || /\.(mp3|wav|ogg|m4a)(\?|$)/.test(u)) return "audio";
  return "file";
}

function sizeLabel(n?: number) {
  if (!n) return "";
  if (n > 1e9) return `${faNum((n / 1e9).toFixed(1))} گیگ`;
  if (n > 1e6) return `${faNum((n / 1e6).toFixed(1))} مگ`;
  return `${faNum(Math.max(1, Math.round(n / 1e3)))} کیلوبایت`;
}

export default function ArchivePanel({ col }: { col: "archive" | "exchange" }) {
  const { brain, op, username, uploads } = useDash();
  const files = brain[col];
  const input = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [err, setErr] = useState("");

  const onFiles = async (list: FileList | null) => {
    if (!list?.length) return;
    setErr("");
    for (const file of Array.from(list)) {
      try {
        setProgress(0);
        const safe = file.name.replace(/[^\w.\-]+/g, "_").slice(-80) || "file";
        const blob = await upload(`users/${username}/uploads/${col}/${safe}`, file, {
          access: "public",
          handleUploadUrl: "/api/upload",
          multipart: file.size > 20 * 1024 * 1024,
          onUploadProgress: (p) => setProgress(Math.round(p.percentage)),
        });
        await op("file.add", { col, url: blob.url, pathname: blob.pathname, title: file.name, contentType: file.type, size: file.size });
      } catch (e) {
        setErr("آپلود نشد: " + (e as Error).message);
      }
    }
    setProgress(null);
    if (input.current) input.current.value = "";
  };

  const isEx = col === "exchange";
  return (
    <Panel title={isEx ? "آرشیو تبادل ایجنت‌ها" : "آرشیو"} emoji={isEx ? "🔁" : "🗂️"} badge={<span className="chip">{faNum(files.length)}</span>}>
      <p className="muted mb-2 text-xs">{isEx ? "فایل‌هایی که ایجنت‌ها با type=file برای هم می‌گذارند. تو هم می‌توانی اضافه کنی." : "عکس، ویدیو و فایل‌هایت؛ همه‌ی ایجنت‌ها لینکشان را می‌بینند."}</p>
      {uploads ? (
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); onFiles(e.dataTransfer.files); }}
          onClick={() => input.current?.click()}
          className="mb-3 cursor-pointer rounded-2xl border-2 border-dashed border-violet-300 bg-white/30 p-4 text-center text-sm transition hover:bg-white/50 dark:border-violet-500/40 dark:bg-white/5"
        >
          <input ref={input} type="file" multiple hidden onChange={(e) => onFiles(e.target.files)} />
          {progress === null ? <>☁️ فایل را اینجا بینداز یا کلیک کن <span className="muted block text-xs">ویدیوهای بزرگ هم مستقیم آپلود می‌شوند</span></> : (
            <div>
              <div className="h-2.5 overflow-hidden rounded-full bg-violet-200"><motion.div className="h-full bg-gradient-to-l from-violet-500 to-fuchsia-500" animate={{ width: `${progress}%` }} /></div>
              <p className="mt-1 text-xs">{faNum(progress)}٪ در حال آپلود...</p>
            </div>
          )}
        </div>
      ) : (
        <p className="mb-3 rounded-xl bg-amber-400/20 p-2 text-xs">آپلود فقط با Vercel Blob فعال است (BLOB_READ_WRITE_TOKEN). فعلاً با لینک اضافه کن.</p>
      )}
      {err && <p className="mb-2 text-xs text-rose-500">{err}</p>}
      <form
        className="mb-3 flex flex-wrap gap-2"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!url.trim()) return;
          await op("file.add", { col, url, title: title || url.split("/").pop() });
          setUrl("");
          setTitle("");
        }}
      >
        <input className="input ltr min-w-0 flex-[2]" placeholder="https://..." value={url} onChange={(e) => setUrl(e.target.value)} />
        <input className="input min-w-0 flex-1" placeholder="عنوان" value={title} onChange={(e) => setTitle(e.target.value)} />
        <button className="btn-ghost btn-sm">🔗 افزودن</button>
      </form>
      {files.length ? (
        <ul className="scroll-thin grid max-h-80 grid-cols-2 gap-2 overflow-y-auto pl-1">
          {files.map((f) => {
            const k = kindOf(f);
            return (
              <li key={f.id} className="glass-soft overflow-hidden text-xs">
                <a href={f.url} target="_blank" rel="noreferrer" className="block aspect-video bg-white/40 dark:bg-white/5">
                  {k === "image" ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={f.url} alt={f.title} className="h-full w-full object-cover" loading="lazy" />
                  ) : k === "video" ? (
                    <video src={f.url} className="h-full w-full object-cover" muted preload="metadata" />
                  ) : (
                    <span className="grid h-full place-items-center text-3xl">{k === "audio" ? "🎵" : "📄"}</span>
                  )}
                </a>
                <div className="p-2">
                  <p className="truncate font-bold" title={f.title}>{f.title}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-1">
                    <ActorChip by={f.by} showName={false} />
                    <span className="muted">{timeAgo(f.createdAt)} {sizeLabel(f.size)}</span>
                  </div>
                  <div className="mt-1 flex gap-1">
                    <CopyButton text={f.url} label="لینک" />
                    <button className="btn-ghost btn-sm !text-rose-500" onClick={() => confirm("حذف شود؟") && op("file.delete", { col, id: f.id })}>🗑</button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyStateWrap kind="folder" text={isEx ? "هنوز ایجنتی فایلی رد و بدل نکرده." : "آرشیو خالیه؛ اولین فایل را بینداز!"} />
      )}
    </Panel>
  );
}
