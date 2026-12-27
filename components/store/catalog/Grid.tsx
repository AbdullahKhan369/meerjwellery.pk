"use client";
import { useEffect, useState } from "react";
import ProductCard from "@/components/shared/ProductCard";
import type { Product } from "@/lib/types";
import s from "./catalog.module.css";

/** Staggered reveal on first mount only; later filter changes render without it. */
export default function Grid({ products }: { products: Product[] }) {
  const [reveal, setReveal] = useState(true);
  useEffect(() => { const t = setTimeout(() => setReveal(false), 1100); return () => clearTimeout(t); }, []);
  return (
    <ul className={`grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4 ${reveal ? s.reveal : ""}`}>
      {products.map((p, i) => <li key={p.id} style={{ "--i": Math.min(i, 11) } as React.CSSProperties}><ProductCard product={p} /></li>)}
    </ul>
  );
}
