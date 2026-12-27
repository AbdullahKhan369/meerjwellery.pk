"use client";
import { useCallback, useEffect, useState } from "react";
import { useCart, type CartItem } from "@/lib/cart";
import { createClient } from "@/lib/supabase/client";

type Live = { price: number; stock: number; name: string; variant: string };
type Row = {
  id: string; stock: number; name: string;
  products: { name: string; price: number; sale_price: number | null; status: string } | null;
};
export type Line = CartItem & { unavailable: boolean; maxQty: number; priceChanged: boolean };

/**
 * The bag keeps a snapshot from when the item was added. This overlays today's price and stock,
 * so the customer sees the total the database will actually charge.
 */
export function useLiveCart() {
  const items = useCart();
  const ids = items.map(i => i.variant_id).sort().join(",");
  const [result, setResult] = useState<{ checked: Set<string>; live: Map<string, Live>; failed: boolean }>(
    { checked: new Set(), live: new Map(), failed: false });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!ids) return;
    let stale = false;
    const list = ids.split(",");
    (async () => {
      try {
        const { data, error } = await createClient()
          .from("variants")
          .select("id, stock, name, products(name, price, sale_price, status)")
          .in("id", list);
        if (error) throw error;
        const live = new Map<string, Live>();
        for (const v of (data ?? []) as unknown as Row[]) {
          const p = v.products;
          if (p && p.status === "active")
            live.set(v.id, { price: p.sale_price ?? p.price, stock: v.stock, name: p.name, variant: v.name });
        }
        if (!stale) setResult({ checked: new Set(list), live, failed: false });
      } catch {
        if (!stale) setResult({ checked: new Set(list), live: new Map(), failed: true });
      }
    })();
    return () => { stale = true; };
  }, [ids, version]);

  const checking = items.some(i => !result.checked.has(i.variant_id));
  const lines: Line[] = items.map(i => {
    const l = result.live.get(i.variant_id);
    const known = !result.failed && result.checked.has(i.variant_id);
    const unavailable = known && (!l || l.stock < 1);
    return {
      ...i,
      ...(l && { price: l.price, name: l.name, variant: l.variant }),
      unavailable,
      maxQty: l ? Math.min(20, Math.max(0, l.stock)) : 20,
      priceChanged: !!l && l.price !== i.price,
    };
  });
  const subtotal = lines.reduce((sum, l) => sum + (l.unavailable ? 0 : l.price * l.qty), 0);
  const blocked = lines.some(l => l.unavailable || l.qty > l.maxQty);
  const refresh = useCallback(() => setVersion(v => v + 1), []);

  return { lines, subtotal, checking, blocked, failed: result.failed, refresh };
}
