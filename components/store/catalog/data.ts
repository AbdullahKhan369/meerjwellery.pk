import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { PRODUCT_SELECT, type Category, type Product } from "@/lib/types";

export type Params = Record<string, string | string[] | undefined>;
export const one = (p: Params, k: string) => { const v = p[k]; return (Array.isArray(v) ? v[0] : v) ?? ""; };
export const price = (p: Product) => p.sale_price ?? p.price;
export const inStock = (p: Product) => (p.variants ?? []).some(v => v.is_active && v.stock > 0);

export const getCategories = cache(async () => {
  const db = await createClient();
  const { data, error } = await db.from("categories").select("*").eq("is_active", true).order("sort_order");
  if (error) throw new Error(error.message);
  return data as Category[];
});

/** Effective price can't be filtered or sorted in PostgREST without a schema change, so read all rows in batches. */
export async function getProducts(categoryIds?: string[]) {
  const db = await createClient(), all: Product[] = [];
  for (let from = 0; ; from += 500) {
    let q = db.from("products").select(PRODUCT_SELECT).eq("status", "active");
    if (categoryIds) q = q.in("category_id", categoryIds);
    const { data, error } = await q.order("created_at", { ascending: false }).order("id").range(from, from + 499);
    if (error) throw new Error(error.message);
    all.push(...(data as Product[]));
    if (data.length < 500) return all;
  }
}

/** A category plus all of its descendants. */
export function withChildren(cats: Category[], id: string) {
  const ids = [id];
  for (let i = 0; i < ids.length; i++) cats.forEach(c => { if (c.parent_id === ids[i] && !ids.includes(c.id)) ids.push(c.id); });
  return ids;
}

export function applyFilters(list: Product[], p: Params, cats: Category[]) {
  const min = Number(one(p, "min")) || 0, max = Number(one(p, "max")) || Infinity;
  const sub = cats.find(c => c.slug === one(p, "sub"));
  const ids = sub && withChildren(cats, sub.id);
  const out = list.filter(x => price(x) >= min && price(x) <= max
    && (!ids || ids.includes(x.category_id ?? ""))
    && (one(p, "stock") !== "1" || inStock(x))
    && (one(p, "sale") !== "1" || x.sale_price != null));
  const sort = one(p, "sort");
  if (sort === "price-asc") out.sort((a, b) => price(a) - price(b));
  if (sort === "price-desc") out.sort((a, b) => price(b) - price(a));
  return out;
}
