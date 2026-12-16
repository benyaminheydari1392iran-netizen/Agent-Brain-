import "server-only";
import { list, put, del } from "@vercel/blob";
import { promises as fs } from "fs";
import path from "path";

/**
 * Tiny JSON key/value store on top of Vercel Blob.
 *
 * Public blob URLs are cached by Vercel's CDN, so overwriting the same pathname
 * can return stale JSON for a while. To always read fresh data, every write
 * creates a NEW immutable version:  `{key}/{timestamp}-{randomSuffix}.json`.
 * Reads list the `{key}/` prefix (an uncached API call), take the newest version
 * and fetch its unique URL. Older versions are pruned after each write.
 * The random suffix also makes every data URL unguessable.
 *
 * Without BLOB_READ_WRITE_TOKEN (local dev) everything is stored in ./.data instead.
 */

export const blobEnabled = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN);

const KEEP_VERSIONS = 3;
const DATA_DIR = path.join(process.cwd(), ".data");

type BlobEntry = { url: string; pathname: string; uploadedAt: Date };

function versionName() {
  return String(Date.now()).padStart(15, "0") + ".json";
}

function newest(entries: BlobEntry[]): BlobEntry[] {
  return [...entries].sort((a, b) => (a.pathname < b.pathname ? 1 : a.pathname > b.pathname ? -1 : 0));
}

async function listAll(prefix: string): Promise<BlobEntry[]> {
  const out: BlobEntry[] = [];
  let cursor: string | undefined;
  do {
    const res = await list({ prefix, cursor, limit: 1000 });
    out.push(...res.blobs.map((b) => ({ url: b.url, pathname: b.pathname, uploadedAt: b.uploadedAt })));
    cursor = res.hasMore ? res.cursor : undefined;
  } while (cursor);
  return out;
}

async function fetchJson<T>(url: string): Promise<T | null> {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) return null;
  return (await res.json()) as T;
}

/* ---------------- filesystem fallback ---------------- */

function fsPath(key: string) {
  const safe = key.split("/").map((p) => p.replace(/[^a-zA-Z0-9_\-.]/g, "_")).join("/");
  return path.join(DATA_DIR, safe + ".json");
}

async function fsGet<T>(key: string): Promise<T | null> {
  try {
    return JSON.parse(await fs.readFile(fsPath(key), "utf8")) as T;
  } catch {
    return null;
  }
}

async function fsSet(key: string, value: unknown) {
  const p = fsPath(key);
  await fs.mkdir(path.dirname(p), { recursive: true });
  await fs.writeFile(p, JSON.stringify(value), "utf8");
}

async function fsGetMany(prefix: string): Promise<Record<string, unknown>> {
  const dir = path.dirname(fsPath(prefix + "x"));
  const out: Record<string, unknown> = {};
  try {
    for (const f of await fs.readdir(dir)) {
      if (!f.endsWith(".json")) continue;
      out[prefix + f.slice(0, -5)] = JSON.parse(await fs.readFile(path.join(dir, f), "utf8"));
    }
  } catch {
    /* empty */
  }
  return out;
}

/* ---------------- public API ---------------- */

export async function kvGet<T>(key: string): Promise<T | null> {
  if (!blobEnabled()) return fsGet<T>(key);
  for (let attempt = 0; attempt < 2; attempt++) {
    const versions = newest(await listAll(key + "/"));
    if (!versions.length) return null;
    const data = await fetchJson<T>(versions[0].url);
    if (data !== null) return data;
  }
  return null;
}

export async function kvSet(key: string, value: unknown): Promise<void> {
  if (!blobEnabled()) return fsSet(key, value);
  await put(`${key}/${versionName()}`, JSON.stringify(value), {
    access: "public",
    addRandomSuffix: true,
    contentType: "application/json",
    cacheControlMaxAge: 60 * 60 * 24 * 365,
  });
  const versions = newest(await listAll(key + "/"));
  const stale = versions.slice(KEEP_VERSIONS).map((v) => v.url);
  if (stale.length) await del(stale).catch(() => undefined);
}

export async function kvDelete(key: string): Promise<void> {
  if (!blobEnabled()) {
    await fs.rm(fsPath(key), { force: true });
    return;
  }
  const versions = await listAll(key + "/");
  if (versions.length) await del(versions.map((v) => v.url));
}

/** Read every key directly under `prefix` (e.g. `users/ali/data/`) with ONE list call. */
export async function kvGetMany(prefix: string): Promise<Record<string, unknown>> {
  if (!blobEnabled()) return fsGetMany(prefix);
  const all = await listAll(prefix);
  const groups: Record<string, BlobEntry[]> = {};
  for (const b of all) {
    const key = b.pathname.slice(0, b.pathname.lastIndexOf("/"));
    (groups[key] ||= []).push(b);
  }
  const out: Record<string, unknown> = {};
  await Promise.all(
    Object.entries(groups).map(async ([key, versions]) => {
      const sorted = newest(versions);
      for (const v of sorted.slice(0, 2)) {
        const data = await fetchJson(v.url).catch(() => null);
        if (data !== null) {
          out[key] = data;
          return;
        }
      }
    }),
  );
  return out;
}

/** Delete an uploaded file from the blob store (only our own store's URLs). */
export async function deleteUpload(url: string) {
  if (!blobEnabled()) return;
  if (!/\.blob\.vercel-storage\.com\//.test(url)) return;
  await del(url).catch(() => undefined);
}
