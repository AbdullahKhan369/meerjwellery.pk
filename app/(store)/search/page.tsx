import type { Metadata } from "next";
import Link from "next/link";
import Grid from "@/components/store/catalog/Grid";
import SearchBox from "@/components/store/catalog/SearchBox";
import { getCategories, getProducts, one, type Params } from "@/components/store/catalog/data";

export const metadata: Metadata = { title: "Search", robots: { index: false, follow: true } };

export default async function Search({ searchParams }: { searchParams: Promise<Params> }) {
  const q = one(await searchParams, "q").trim().slice(0, 80);
  const [cats, products] = await Promise.all([getCategories(), getProducts()]);
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const names = new Map(cats.map(c => [c.id, c.name]));
  const found = words.length ? products.filter(p => {
    const text = `${p.name} ${p.description} ${names.get(p.category_id ?? "") ?? ""}`.toLowerCase();
    return words.every(w => text.includes(w));
  }) : [];
  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <h1 className="mb-4 text-4xl">Search</h1>
      <SearchBox initial={q} />
      {found.length > 0 ? <>
        <p className="mb-4 text-sm">{found.length} {found.length === 1 ? "result" : "results"} for “{q}”</p>
        <Grid products={found.slice(0, 48)} />
        {found.length > 48 && <p className="mt-8 text-sm">Showing the first 48. Add a word to narrow the search.</p>}
      </> : (
        <div className="py-8">
          <p className="mb-4">{q ? `Nothing found for “${q}”. Try a shorter word, or pick a category.` : "Type a name or style, or pick a category."}</p>
          <ul className="flex flex-wrap gap-2">
            {cats.filter(c => !c.parent_id).map(c => <li key={c.id}><Link className="btn-line" href={`/category/${c.slug}`}>{c.name}</Link></li>)}
            <li><Link className="btn-dark" href="/shop">All jewellery</Link></li>
          </ul>
        </div>)}
    </main>
  );
}
