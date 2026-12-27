import { cache } from "react";
import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { PRODUCT_SELECT, type Product, type Settings } from "@/lib/types";

/** Active product by slug, or null. Throws on a database error so error.tsx shows instead of a false 404. */
export const getProduct = cache(async (slug: string): Promise<Product | null> => {
  const db = await createClient();
  // status/is_active are filtered here too: a signed-in admin passes RLS for drafts.
  const { data, error } = await db.from("products").select(PRODUCT_SELECT).eq("slug", slug).eq("status", "active").maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;
  const p = data as Product;
  return {
    ...p,
    variants: (p.variants ?? []).filter(v => v.is_active).sort((a, b) => a.sort_order - b.sort_order),
    product_images: [...(p.product_images ?? [])].sort((a, b) => a.sort_order - b.sort_order),
  };
});

export const getSettings = cache(async (): Promise<Settings | null> => {
  const db = await createClient();
  const { data } = await db.from("settings").select("*").eq("id", 1).maybeSingle();
  return data as Settings | null;
});

export type InfoPage = { slug: string; title: string; body: string };
export async function getInfoPages(): Promise<InfoPage[]> {
  const db = await createClient();
  const { data } = await db.from("pages").select("slug,title,body").in("slug", ["size-guide", "shipping"]);
  return (data ?? []) as InfoPage[];
}

export type Review = { id: string; name: string; rating: number; body: string; created_at: string };
/** null means the query failed (different from "no reviews yet"). */
export const getReviews = cache(async (productId: string): Promise<Review[] | null> => {
  const db = await createClient();
  const { data, error } = await db.from("reviews").select("id,name,rating,body,created_at")
    .eq("product_id", productId).eq("is_approved", true).order("created_at", { ascending: false }).limit(1000);
  return error ? null : (data as Review[]);
});

export const average = (r: Review[]) => r.reduce((n, x) => n + x.rating, 0) / r.length;

/** Same category first; newest products if the category has nothing else. */
export async function getRelated(p: Product): Promise<Product[]> {
  const db = await createClient();
  const query = () => db.from("products").select(PRODUCT_SELECT).eq("status", "active").neq("id", p.id)
    .order("created_at", { ascending: false }).limit(4);
  if (p.category_id) {
    const { data } = await query().eq("category_id", p.category_id);
    if (data?.length) return data as Product[];
  }
  const { data } = await query();
  return (data ?? []) as Product[];
}

/** Absolute site origin, needed for share links and Open Graph URLs. */
export async function getOrigin() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto.split(",")[0]}://${host.split(",")[0]}`;
}
