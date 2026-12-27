import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import SaleTool from "@/components/admin/catalog/SaleTool";
import { categoryOptions } from "@/components/admin/catalog/util";

export default async function SalePage() {
  const { supabase: db } = await requireAdmin();
  const { data, error } = await db.from("categories").select("id, parent_id, name, sort_order");
  if (error) throw new Error(error.message);
  return (
    <div className="max-w-xl space-y-4 p-4">
      <Link className="text-sm underline" href="/admin/products">Back to products</Link>
      <h1 className="text-3xl">Category sale</h1>
      <p className="text-sm">Changes the sale price of every draft and active product in a category, including its subcategories. To discount hand-picked products, select them in the product list.</p>
      {data.length ? <SaleTool options={categoryOptions(data)} /> : <p className="card">Add a category first.</p>}
    </div>
  );
}
