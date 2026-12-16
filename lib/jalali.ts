// Jalali (Persian) calendar helpers built on Intl — no extra dependency.
const partsFmt = new Intl.DateTimeFormat("en-US-u-ca-persian", { year: "numeric", month: "numeric", day: "numeric", timeZone: "UTC" });

export function jParts(d: Date) {
  const p = partsFmt.formatToParts(d);
  const get = (t: string) => Number(p.find((x) => x.type === t)?.value.replace(/[^\d]/g, ""));
  return { y: get("year"), m: get("month"), d: get("day") };
}

const utc = (y: number, m: number, d: number) => new Date(Date.UTC(y, m, d));
export const isoDay = (d: Date) => d.toISOString().slice(0, 10);
export const todayUTC = () => {
  const n = new Date();
  return utc(n.getFullYear(), n.getMonth(), n.getDate());
};

/** All days (as UTC dates) of the Jalali month containing `anchor`. */
export function jMonthDays(anchor: Date): Date[] {
  const { d } = jParts(anchor);
  const first = new Date(anchor.getTime() - (d - 1) * 864e5);
  const { m } = jParts(first);
  const days: Date[] = [];
  for (let i = 0; i < 32; i++) {
    const day = new Date(first.getTime() + i * 864e5);
    if (jParts(day).m !== m) break;
    days.push(day);
  }
  return days;
}

/** Saturday-first weekday index (0 = شنبه). */
export const satIndex = (d: Date) => (d.getUTCDay() + 1) % 7;

export function jMonthTitle(d: Date) {
  return new Intl.DateTimeFormat("fa-IR-u-ca-persian", { year: "numeric", month: "long", timeZone: "UTC" }).format(d);
}
export function jDayNum(d: Date) {
  return new Intl.DateTimeFormat("fa-IR-u-ca-persian", { day: "numeric", timeZone: "UTC" }).format(d);
}
export function jFull(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("fa-IR-u-ca-persian", { dateStyle: "full", timeZone: "UTC" }).format(utc(y, m - 1, d));
}
export const WEEKDAYS = ["ش", "ی", "د", "س", "چ", "پ", "ج"];
