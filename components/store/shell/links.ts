import type { Category } from "@/lib/types";

export type NavLink = { label: string; href: string; panel: Category[] };

export const topLevel = (all: Category[]) => all.filter(c => !c.parent_id);

export function findCategory(all: Category[], needle: string) {
  return all.find(c => c.slug === needle) ?? all.find(c => c.slug.includes(needle));
}

/** Link to the category if it exists, otherwise to a search so the link never 404s. */
export function categoryHref(all: Category[], needle: string) {
  const found = findCategory(all, needle);
  return found ? `/category/${found.slug}` : `/search?q=${needle}`;
}

export function navLinks(_all: Category[]): NavLink[] {
  return []; // the category bar is built only from admin categories
}

/** wa.me link, or null while the setting still holds the schema placeholder. */
export function whatsappHref(value: string | null | undefined) {
  let digits = (value ?? "").replace(/\D/g, "").replace(/^00/, "");
  if (digits.startsWith("0")) digits = `92${digits.slice(1)}`;
  return digits.length < 11 || digits === "920000000000" ? null : `https://wa.me/${digits}`;
}

/** Accepts a full URL, a domain path or a bare handle. */
export function socialHref(value: string | null | undefined, host: "instagram.com" | "facebook.com") {
  const v = (value ?? "").trim();
  if (!v) return null;
  if (/^https?:\/\//i.test(v)) return v;
  if (v.toLowerCase().includes(host)) return `https://${v}`;
  return `https://${host}/${v.replace(/^@/, "")}`;
}
