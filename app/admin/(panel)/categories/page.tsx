import { requireAdmin } from "@/lib/admin/auth";
import CategoryManager from "@/components/admin/catalog/CategoryManager";
import type { Category } from "@/lib/types";

export default async function CategoriesPage() {
  const { supabase: db } = await requireAdmin();
  const { data, error } = await db.from("categories").select("*").order("sort_order").order("name");
  if (error) throw new Error(error.message);
  return <CategoryManager categories={data as Category[]} />;
}
