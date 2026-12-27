"use client";
import { useSyncExternalStore } from "react";
const KEY = "wishlist-v1", EMPTY: string[] = [];
let cache: string[] | null = null;
const listeners = new Set<() => void>();
const read = () => {
  if (cache) return cache;
  try { cache = JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { cache = []; }
  return cache!;
};
export function toggleWishlist(productId: string) {
  cache = read().includes(productId) ? read().filter(i => i !== productId) : [...read(), productId];
  try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch {}
  listeners.forEach(f => f());
}
export const useWishlist = () => useSyncExternalStore(
  f => { listeners.add(f); return () => { listeners.delete(f); }; }, read, () => EMPTY);
