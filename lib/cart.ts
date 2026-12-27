"use client";
import { useSyncExternalStore } from "react";
/** Prices here are for display only; place_order recalculates everything. */
export type CartItem = { variant_id: string; qty: number; name: string; variant: string; price: number; image: string; slug: string };
const KEY = "cart-v1", EMPTY: CartItem[] = [];
let cache: CartItem[] | null = null;
const listeners = new Set<() => void>();
const read = () => {
  if (cache) return cache;
  try { cache = JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { cache = []; }
  return cache!;
};
const write = (items: CartItem[]) => {
  cache = items;
  try { localStorage.setItem(KEY, JSON.stringify(items)); } catch {}
  listeners.forEach(f => f());
};
const clamp = (n: number) => Math.max(1, Math.min(20, n));
export const cart = {
  add(item: CartItem) {
    const items = read(), found = items.find(i => i.variant_id === item.variant_id);
    write(found ? items.map(i => i === found ? { ...i, qty: clamp(i.qty + item.qty) } : i) : [...items, item]);
  },
  setQty: (id: string, qty: number) => write(read().map(i => i.variant_id === id ? { ...i, qty: clamp(qty) } : i)),
  remove: (id: string) => write(read().filter(i => i.variant_id !== id)),
  clear: () => write([]),
};
export const useCart = () => useSyncExternalStore(
  f => { listeners.add(f); return () => { listeners.delete(f); }; }, read, () => EMPTY);
