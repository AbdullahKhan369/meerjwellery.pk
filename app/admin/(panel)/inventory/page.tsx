import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { Pager } from "@/components/admin/catalog/Server";
import StockRow from "@/components/admin/catalog/StockRow";
import { searchTerm } from "@/components/admin/catalog/util";

const SIZE = 50;
type Row = { id: string; name: string; sku: string | null; stock: number; is_active: boolean; products: { id: string; name: string; status: string } };

export default async function InventoryPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const { supabase: db } = await requireAdmin();
  const sp = await searchParams;
  const q = sp.q ?? "", level = sp.level ?? "";
  const page = Math.max(1, Math.floor(Number(sp.page)) || 1);

  let query = db.from("variants").select("id, name, sku, stock, is_active, products!inner(id, name, status)", { count: "exact" });
  const term = searchTerm(q);
  if (term) {
    const found = await db.from("products").select("id").ilike("name", `%${term}%`).limit(100);
    if (found.error) throw new Error(found.error.message);
    query = query.or([`sku.ilike."%${term.replace(/\\/g, "\\\\")}%"`, found.data.length ? `product_id.in.(${found.data.map(p => p.id).join(",")})` : ""].filter(Boolean).join(","));
  }
  if (level === "out") query = query.eq("stock", 0);
  if (level === "low") query = query.gt("stock", 0).lte("stock", 5);
  const { data, count, error } = await query.order("stock").order("id").range((page - 1) * SIZE, page * SIZE - 1);
  if (error && error.code !== "PGRST103") throw new Error(error.message);
  const rows = (data ?? []) as unknown as Row[];

  return (
    <div className="max-w-3xl space-y-4 p-4">
      <h1 className="text-3xl">Inventory</h1>
      <form className="card grid gap-3 sm:grid-cols-[2fr_1fr_auto] sm:items-end" action="/admin/inventory">
        <label className="text-sm">Search product or SKU<input className="input mt-1" type="search" name="q" defaultValue={q} /></label>
        <label className="text-sm">Stock level
          <select className="input mt-1" name="level" defaultValue={level}><option value="">All</option><option value="low">Low (1 to 5)</option><option value="out">Out of stock</option></select>
        </label>
        <button className="btn-dark">Filter</button>
      </form>
      {rows.length ? (
        <ul className="space-y-2">
          {rows.map(r => (
            <li key={r.id} className="card flex flex-wrap items-center justify-between gap-3 p-3">
              <div className="min-w-0">
                <Link className="font-medium underline-offset-4 hover:underline" href={`/admin/products/${r.products.id}`}>{r.products.name}</Link>
                <p className="text-sm text-ink/70">{r.name}{r.sku ? `, SKU ${r.sku}` : ""}{r.is_active ? "" : ", inactive variant"}{r.products.status !== "active" ? `, ${r.products.status}` : ""}</p>
                {r.stock === 0 && <p className="text-sm font-medium text-ruby">Out of stock</p>}
              </div>
              <StockRow id={r.id} stock={r.stock} label={`${r.products.name}, ${r.name}`} />
            </li>
          ))}
        </ul>
      ) : <p className="card">{q || level || page > 1 ? <>No variants match. <Link className="underline" href="/admin/inventory">Clear filters</Link></> : "No stock to show yet. Add a product first."}</p>}
      <Pager page={page} pages={Math.ceil((count ?? 0) / SIZE)} params={{ q, level }} path="/admin/inventory" />
    </div>
  );
}
