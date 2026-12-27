import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import ProductList from "@/components/admin/catalog/ProductList";
import { Pager } from "@/components/admin/catalog/Server";
import { categoryOptions, isUuid, searchTerm } from "@/components/admin/catalog/util";
import type { Category, Product } from "@/lib/types";
import { PRODUCT_SELECT } from "@/lib/types";

const SIZE = 20;

export default async function ProductsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const { supabase: db } = await requireAdmin();
  const sp = await searchParams;
  const q = sp.q ?? "", status = sp.status ?? "", category = sp.category ?? "";
  const page = Math.max(1, Math.floor(Number(sp.page)) || 1);

  const cats = await db.from("categories").select("*").order("sort_order");
  if (cats.error) throw new Error(cats.error.message);
  const categories = cats.data as Category[];

  let query = db.from("products").select(PRODUCT_SELECT, { count: "exact" });
  const term = searchTerm(q);
  if (term) {
    const sku = await db.from("variants").select("product_id").ilike("sku", `%${term}%`).limit(100);
    if (sku.error) throw new Error(sku.error.message);
    const ids = [...new Set(sku.data.map(r => r.product_id))];
    query = query.or([`name.ilike."%${term.replace(/\\/g, "\\\\")}%"`, ids.length ? `id.in.(${ids.join(",")})` : ""].filter(Boolean).join(","));
  }
  if (["draft", "active", "archived"].includes(status)) query = query.eq("status", status);
  if (category === "none") query = query.is("category_id", null);
  else if (isUuid(category)) query = query.in("category_id", [category, ...categories.filter(c => c.parent_id === category).map(c => c.id)]);

  const { data, count, error } = await query.order("created_at", { ascending: false }).order("id").range((page - 1) * SIZE, page * SIZE - 1);
  // PGRST103 = page is past the last row
  if (error && error.code !== "PGRST103") throw new Error(error.message);
  const products = (data ?? []) as Product[];
  const filtered = !!(q || status || category);

  return (
    <div className="space-y-4 p-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl">Products</h1>
        <div className="flex gap-2">
          <Link className="btn-line" href="/admin/products/sale">Category sale</Link>
          <Link className="btn-dark" href="/admin/products/new">Add product</Link>
        </div>
      </header>
      <form className="card grid gap-3 sm:grid-cols-[2fr_1fr_1fr_auto] sm:items-end" action="/admin/products">
        <label className="text-sm">Search name or SKU<input className="input mt-1" type="search" name="q" defaultValue={q} /></label>
        <label className="text-sm">Status
          <select className="input mt-1" name="status" defaultValue={status}>
            <option value="">All</option><option value="active">Active</option><option value="draft">Draft</option><option value="archived">Archived</option>
          </select>
        </label>
        <label className="text-sm">Category
          <select className="input mt-1" name="category" defaultValue={category}>
            <option value="">All</option><option value="none">No category</option>
            {categoryOptions(categories).map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
        </label>
        <button className="btn-dark">Filter</button>
      </form>
      {products.length ? (
        <ProductList key={`${page}-${q}-${status}-${category}`} products={products} categories={categories} />
      ) : (
        <div className="card text-center">
          <p>{filtered || page > 1 ? "No products match this search." : "No products yet. Add your first one."}</p>
          <Link className="btn-line mt-3" href={filtered || page > 1 ? "/admin/products" : "/admin/products/new"}>{filtered || page > 1 ? "Clear filters" : "Add product"}</Link>
        </div>
      )}
      <Pager page={page} pages={Math.ceil((count ?? 0) / SIZE)} params={{ q, status, category }} path="/admin/products" />
    </div>
  );
}
