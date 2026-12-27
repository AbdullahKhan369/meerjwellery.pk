"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { PRODUCT_SELECT, type Product } from "@/lib/types";
import ProductCard from "@/components/shared/ProductCard";

const key = "meer.recent.v1";

export default function Recent({ current }: { current?: string }) {
  const [items, setItems] = useState<Product[]>([]);
  useEffect(() => {
    let stale = false;
    async function load() {
      const saved = JSON.parse(localStorage.getItem(key) ?? "[]");
      if (!Array.isArray(saved)) return;
      const ids = saved.filter(id => typeof id === "string" && /^[\da-f-]{36}$/i.test(id) && id !== current).slice(0, 4);
      if (current) localStorage.setItem(key, JSON.stringify([current, ...ids].slice(0, 4)));
      if (!ids.length) return;
      const { data } = await createClient().from("products").select(PRODUCT_SELECT).eq("status","active").in("id", ids);
      if (!stale && data) setItems((data as Product[]).sort((a,b) => ids.indexOf(a.id) - ids.indexOf(b.id)));
    }
    load().catch(() => {}); // Optional on devices with storage disabled.
    return () => { stale = true; };
  }, [current]);
  return items.length ? <div className="recent">
    <h2>Recently viewed</h2>
    <ul>{items.map(p => <li key={p.id}><ProductCard product={p}/></li>)}</ul>
    <button type="button" onClick={() => { setItems([]); try { localStorage.removeItem(key); } catch {} }}>Clear history</button>
  </div> : null;
}
