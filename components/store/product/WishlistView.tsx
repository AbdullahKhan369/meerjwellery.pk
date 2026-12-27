"use client";
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import ProductCard from "@/components/shared/ProductCard";
import { createClient } from "@/lib/supabase/client";
import { PRODUCT_SELECT, type Product } from "@/lib/types";
import { toggleWishlist, useWishlist } from "@/lib/wishlist";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const never = () => () => {};

export default function WishlistView() {
  const ids = useWishlist();
  // false on the server and during hydration, so a saved list never flashes "empty".
  const mounted = useSyncExternalStore(never, () => true, () => false);
  const [result, setResult] = useState<{ asked: string[]; products: Product[] }>({ asked: [], products: [] });
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const pending = ids.some(id => !result.asked.includes(id));

  useEffect(() => {
    if (!pending) return; // removing an item needs no new request
    let stale = false;
    setFailed(false);
    (async () => {
      const valid = ids.filter(id => UUID.test(id));
      let products: Product[] = [];
      if (valid.length) {
        const { data, error } = await createClient().from("products").select(PRODUCT_SELECT).in("id", valid).eq("status", "active");
        if (error) throw error;
        products = data as Product[];
      }
      if (!stale) setResult({ asked: ids, products });
    })().catch(() => { if (!stale) setFailed(true); });
    return () => { stale = true; };
  }, [ids, pending, attempt]);

  if (!mounted || (pending && !failed))
    return (
      <div role="status" className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        <span className="sr-only">Loading your wishlist</span>
        {[0, 1, 2, 3].map(i => <div key={i} className="aspect-[4/5] animate-pulse rounded-lg bg-emerald/10" />)}
      </div>
    );

  if (ids.length === 0)
    return (
      <div className="py-12 text-center">
        <p>Nothing saved yet. Use “Save to wishlist” on any product to keep it here.</p>
        <Link href="/shop" className="btn-dark mt-6">Browse the shop</Link>
      </div>
    );

  if (failed)
    return (
      <div role="alert" className="py-12 text-center">
        <p>Your wishlist didn’t load. Check your connection and try again.</p>
        <button type="button" className="btn-dark mt-6" onClick={() => { setFailed(false); setAttempt(a => a + 1); }}>Try again</button>
      </div>
    );

  // Newest saves first.
  const saved = [...ids].reverse().flatMap(id => result.products.find(p => p.id === id) ?? []);
  const gone = ids.filter(id => !result.products.some(p => p.id === id));

  return (
    <>
      {gone.length > 0 && (
        <div className="card mt-6 flex flex-wrap items-center justify-between gap-3">
          <p>{gone.length === 1 ? "1 saved item is" : `${gone.length} saved items are`} no longer available.</p>
          <button type="button" className="btn-line" onClick={() => gone.forEach(toggleWishlist)}>Remove unavailable</button>
        </div>
      )}
      <ul className="mt-6! grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">
        {saved.map(p => (
          <li key={p.id} className="flex min-w-0 flex-col">
            <ProductCard product={p} />
            {p.variants?.filter(v => v.is_active).every(v => v.stock === 0) && <p className="text-sm text-ruby">Sold out</p>}
            <div className="mt-auto grid gap-2 pt-3">
              <Link href={`/product/${p.slug}`} className="btn-dark px-3 text-sm">View<span className="sr-only"> {p.name}</span></Link>
              <button type="button" className="btn-line px-3 text-sm" onClick={() => toggleWishlist(p.id)}>Remove<span className="sr-only"> {p.name}</span></button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
