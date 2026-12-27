export type ActionResult = { ok: boolean; message: string; id?: string; partial?: boolean };

export const fail = (message: string, partial = false): ActionResult => ({ ok: false, message, partial });
export const done = (message: string, id?: string): ActionResult => ({ ok: true, message, id });

export const slugify = (s: string) =>
  s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80).replace(/-+$/, "");

export const isUuid = (v: unknown): v is string => typeof v === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
export const isWhole = (v: unknown, min = 0, max = 100_000_000): v is number => Number.isInteger(v) && (v as number) >= min && (v as number) <= max;

/** Strips characters that would break a PostgREST filter, then escapes LIKE wildcards. */
export const searchTerm = (q: string) => q.replace(/[,()"\\*]/g, " ").trim().slice(0, 60).replace(/[%_]/g, "\\$&");

export const chunk = <T,>(list: T[], size = 200) => Array.from({ length: Math.ceil(list.length / size) }, (_, i) => list.slice(i * size, i * size + size));

type DbError = { code?: string; message: string };
export function readable(e: DbError) {
  if (e.code === "23505") {
    if (e.message.includes("sku")) return "That SKU is already used by another variant.";
    if (e.message.includes("slug")) return "That slug is already in use.";
    if (e.message.includes("name")) return "Two variants of one product cannot share a name.";
  }
  if (e.code === "23514") return "A value is outside the allowed range. Check prices, stock and slug.";
  if (e.code === "23503") return "This item is linked to other records that no longer match. Reload and try again.";
  if (e.code === "42501") return "You do not have permission to do this.";
  return `Could not save: ${e.message}`;
}

/** Category options in tree order, children indented under their parent. */
export function categoryOptions<T extends { id: string; parent_id: string | null; name: string; sort_order: number }>(cats: T[]) {
  const sorted = [...cats].sort((a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name));
  return sorted.filter(c => !c.parent_id).flatMap(top => [
    { id: top.id, label: top.name },
    ...sorted.filter(c => c.parent_id === top.id).map(c => ({ id: c.id, label: `\u00a0\u00a0\u00a0${c.name}` })),
  ]);
}
