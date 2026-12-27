import type { ProductImage } from "@/lib/types";

/** The variant's own photos, then shared ones. Falls back to every photo so the gallery is never empty. */
export function imagesFor(all: ProductImage[], variantId: string | undefined) {
  const own = all.filter(i => i.variant_id === variantId);
  const shared = all.filter(i => !i.variant_id);
  const list = [...own, ...shared];
  return list.length ? list : all;
}

/** next/image can only optimise hosts allowed in next.config.ts. */
export const isSupabaseUrl = (url: string) => {
  try { return new URL(url).hostname.endsWith(".supabase.co"); } catch { return false; }
};
