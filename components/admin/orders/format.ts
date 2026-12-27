/** Pure helpers shared by the orders, coupons, reviews and customers screens. */
const TZ = "Asia/Karachi";
export const fmtDate = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: TZ, day: "numeric", month: "short", year: "numeric" }).format(new Date(iso));
export const fmtDateTime = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: TZ, day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true }).format(new Date(iso));
/** YYYY-MM-DD in Pakistan time, for date inputs. */
export const dayInPK = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(d);

/** Returns the value only if it is a real calendar date written YYYY-MM-DD. */
export function validDay(v: string | undefined): string {
  if (!v || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return "";
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v ? v : "";
}
/** Pakistan has no daylight saving, so a fixed +05:00 offset is exact. */
export const dayStart = (day: string) => `${day}T00:00:00+05:00`;
export const nextDayStart = (day: string) => dayStart(new Date(Date.parse(`${day}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10));

/** Same normalisation as place_order() in the database. */
export const normalizePhone = (v: string) => v.replace(/[\s-]/g, "").replace(/^(\+92|0092|92)/, "0");
export const intlPhone = (local: string) => `92${local.replace(/^0/, "")}`;
export const telLink = (local: string) => `tel:+${intlPhone(local)}`;
export const waLink = (local: string, text: string) => `https://wa.me/${intlPhone(local)}?text=${encodeURIComponent(text)}`;

export const isUuid = (v: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
/** Escapes LIKE wildcards. PostgREST also treats * as a wildcard, so drop it. */
export const likeTerm = (v: string) => `%${v.replace(/\*/g, "").replace(/[\\%_]/g, "\\$&")}%`;

export const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
export const pageNo = (v: string | string[] | undefined) => Math.min(Math.max(Math.trunc(Number(one(v))) || 1, 1), 100_000);
export function qs(params: Record<string, string | number | undefined>) {
  const s = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== "" && !(k === "page" && v === 1)) s.set(k, String(v));
  const out = s.toString();
  return out ? `?${out}` : "";
}
