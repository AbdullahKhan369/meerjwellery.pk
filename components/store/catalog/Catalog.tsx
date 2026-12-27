import Link from "next/link";
import type { Category, Product } from "@/lib/types";
import { applyFilters, one, type Params } from "./data";
import Filters from "./Filters";
import Grid from "./Grid";

export default function Catalog({ title, path, products, cats, subs, params }:
  { title: string; path: string; products: Product[]; cats: Category[]; subs: Category[]; params: Params }) {
  const list = applyFilters(products, params, cats);
  const show = Math.max(24, Number(one(params, "show")) || 24);
  const next = new URLSearchParams();
  for (const k of Object.keys(params)) if (one(params, k)) next.set(k, one(params, k));
  next.set("show", String(show + 24));
  return (
    <section className="collection mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <p className="collection-count">{list.length} {list.length === 1 ? "piece" : "pieces"}</p>
      <h1 className="mb-6 text-4xl sm:text-5xl">{title}</h1>
      <Filters subs={subs.map(({ slug, name }) => ({ slug, name }))} count={list.length} />
      {list.length ? <Grid products={list.slice(0, show)} /> : (
        <div className="py-16 text-center">
          <p className="mb-4">{products.length ? "No pieces match these filters." : "No pieces here yet."}</p>
          <Link className="btn-dark" href={products.length ? path : "/shop"}>{products.length ? "Clear filters" : "Browse all jewellery"}</Link>
        </div>)}
      {list.length > show && <div className="mt-10 text-center"><Link scroll={false} replace href={`${path}?${next}`} className="btn-line">Load more</Link></div>}
    </section>
  );
}
