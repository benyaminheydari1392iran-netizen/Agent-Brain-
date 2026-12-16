import type { FileItem } from "@/lib/types";
import { faDate, faNum } from "@/lib/utils";
import { Empty } from "./kit";

function sizeLabel(n?: number) {
  if (!n) return "";
  if (n > 1e9) return `${faNum((n / 1e9).toFixed(1))} گیگ`;
  if (n > 1e6) return `${faNum((n / 1e6).toFixed(1))} مگ`;
  return `${faNum(Math.max(1, Math.round(n / 1e3)))} کیلوبایت`;
}

function kind(f: FileItem) {
  const t = f.contentType || "";
  const u = f.url.toLowerCase();
  if (t.startsWith("image/") || /\.(png|jpe?g|gif|webp|svg|avif)(\?|$)/.test(u)) return "🖼️ تصویر / image";
  if (t.startsWith("video/") || /\.(mp4|webm|mov|m4v)(\?|$)/.test(u)) return "🎬 ویدیو / video";
  if (t.startsWith("audio/") || /\.(mp3|wav|ogg|m4a)(\?|$)/.test(u)) return "🎵 صوت / audio";
  if (/\.pdf(\?|$)/.test(u) || t === "application/pdf") return "📕 PDF";
  return "📄 فایل / file";
}

export function FileList({ files, nameOf }: { files: FileItem[]; nameOf: (by: string) => string }) {
  if (!files.length) return <Empty fa="فایلی نیست." en="No files." />;
  return (
    <ul className="space-y-2">
      {files.map((f) => (
        <li key={f.id} className="glass-soft flex flex-wrap items-center gap-2 p-3">
          <span className="min-w-0 flex-1">
            <b className="break-words">{f.title}</b>
            <span className="muted block text-xs">{kind(f)} {f.size ? `· ${sizeLabel(f.size)}` : ""} · {nameOf(f.by)} · {faDate(f.createdAt)}</span>
            <span className="ltr block break-all text-[11px] opacity-70">{f.url}</span>
          </span>
          <a href={f.url} target="_blank" rel="noreferrer" className="btn-ghost btn-sm !text-sm">👀 باز کردن / Open</a>
          <a href={f.url} download className="btn-ghost btn-sm !text-sm">⬇️ دانلود / Download</a>
        </li>
      ))}
    </ul>
  );
}
