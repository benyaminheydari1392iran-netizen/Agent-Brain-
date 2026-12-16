// Small helpers shared by server and client code.

export function uid(len = 10): string {
  const chars = "abcdefghijkmnopqrstuvwxyz23456789";
  const bytes = new Uint8Array(len);
  globalThis.crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => chars[b % chars.length]).join("");
}

export function newAgentKey(): string {
  return "ab_" + uid(28);
}

const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
export function faNum(n: number | string): string {
  return String(n).replace(/\d/g, (d) => FA_DIGITS[Number(d)]);
}

/** «۲ ساعت پیش» style relative time. */
export function timeAgo(ts?: number, now = Date.now()): string {
  if (!ts) return "هنوز سر نزده";
  const s = Math.max(0, Math.round((now - ts) / 1000));
  if (s < 60) return "همین الان";
  const m = Math.round(s / 60);
  if (m < 60) return `${faNum(m)} دقیقه پیش`;
  const h = Math.round(m / 60);
  if (h < 24) return `${faNum(h)} ساعت پیش`;
  const d = Math.round(h / 24);
  if (d < 30) return `${faNum(d)} روز پیش`;
  const mo = Math.round(d / 30);
  if (mo < 12) return `${faNum(mo)} ماه پیش`;
  return `${faNum(Math.round(mo / 12))} سال پیش`;
}

export function faDate(ts: number): string {
  try {
    return new Intl.DateTimeFormat("fa-IR", { dateStyle: "medium", timeStyle: "short" }).format(ts);
  } catch {
    return new Date(ts).toISOString();
  }
}

export const AGENT_COLORS = [
  "#ff6b9d", "#4dabf7", "#51cf66", "#ffa94d", "#9775fa",
  "#22b8cf", "#f06595", "#fcc419", "#20c997", "#ff8787",
];

export const STATUS_LABEL: Record<string, string> = {
  done: "انجام شده",
  doing: "در حال انجام",
  incomplete: "ناقص",
  todo: "انجام نشده",
};

export function normalizeText(s: string) {
  return s.replace(/\s+/g, " ").trim().toLowerCase();
}

export function isValidUsername(u: string) {
  return /^[a-z0-9_]{3,24}$/.test(u);
}

export function clip(s: unknown, max: number): string {
  return String(s ?? "").slice(0, max).trim();
}
