import { requireAdmin } from "@/lib/admin/auth";
import ProductEditor from "@/components/admin/catalog/ProductEditor";

export default async function NewProductPage() {
  const { supabase: db } = await requireAdmin();
  const { data, error } = await db.from("categories").select("id, parent_id, name, sort_order");
  if (error) throw new Error(error.message);
  return <ProductEditor categories={data} />;
}
