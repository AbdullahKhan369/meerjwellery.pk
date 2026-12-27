import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";
import ProductEditor from "@/components/admin/catalog/ProductEditor";
import { isUuid } from "@/components/admin/catalog/util";
import { PRODUCT_SELECT, type Product } from "@/lib/types";

export default async function EditProductPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  const { supabase: db } = await requireAdmin();
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const [product, cats] = await Promise.all([
    db.from("products").select(PRODUCT_SELECT).eq("id", id).maybeSingle(),
    db.from("categories").select("id, parent_id, name, sort_order"),
  ]);
  if (product.error || cats.error) throw new Error((product.error ?? cats.error)!.message);
  if (!product.data) notFound();
  const p = product.data as Product & { updated_at: string };
  // the key reloads the form with fresh values after each save
  return <ProductEditor key={p.updated_at} product={p} categories={cats.data} notice={(await searchParams).saved} />;
}
