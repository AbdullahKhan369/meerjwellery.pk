"use client";
import Image from "next/image";
import QuickShop from "@/components/store/product/QuickShop";
import Link from "next/link";
import type { Product } from "@/lib/types";
import { pkr } from "@/lib/money";
import { toggleWishlist, useWishlist } from "@/lib/wishlist";
import s from "@/components/store/catalog/catalog.module.css";

const SIZES = "(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw";

export default function ProductCard({ product: p }: { product: Product }) {
  const [first, second] = [...(p.product_images ?? [])].sort((a, b) => a.sort_order - b.sort_order);
  const soldOut = !(p.variants ?? []).some(v => v.is_active && v.stock > 0);
  const off = p.sale_price != null ? Math.round((1 - p.sale_price / p.price) * 100) : 0;
  const saved = useWishlist().includes(p.id);
  return (
    <article className={`${s.card} relative`}>
      <Link href={`/product/${p.slug}`} className="block">
        <div className={`${s.frame} aspect-[4/5] bg-emerald/10`}>
          {first ? <Image src={first.url} alt={first.alt || p.name} fill sizes={SIZES} className={`object-cover ${soldOut ? "opacity-60" : ""}`} />
            : <div className="grid h-full place-content-center text-center text-xs text-emerald">
                <img src="/brand/mark.png" alt="" className="mx-auto mb-2 size-12 rounded-md" />
                Photo coming soon
              </div>}
          {second && <Image src={second.url} alt="" fill sizes={SIZES} className={`${s.second} object-cover`} />}
          {soldOut ? <span className="absolute bottom-2 left-2 bg-ink px-2 py-1 text-xs text-ivory">Sold out</span>
            : off > 0 && <span className="absolute bottom-2 left-2 bg-ruby px-2 py-1 text-xs text-ivory">{off}% off</span>}
        </div>
        <h3 className="mt-3 leading-snug">{p.name}</h3>
        <p className="mt-1 flex flex-wrap gap-x-2 text-sm">
          <span className={off ? "font-medium text-ruby" : "font-medium"}>{pkr(p.sale_price ?? p.price)}</span>
          {p.sale_price != null && <s className="opacity-60">{pkr(p.price)}</s>}
        </p>
      </Link>
      <button type="button" onClick={() => toggleWishlist(p.id)} aria-pressed={saved} aria-label={`Save ${p.name} to wishlist`}
        className="absolute right-2 top-2 grid size-11 place-items-center rounded-full bg-ivory/90 text-ink transition-transform active:scale-90">
        <svg viewBox="0 0 24 24" className="size-5" fill={saved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.6" aria-hidden>
          <path d="M12 20s-8-4.9-8-11a4.4 4.4 0 0 1 8-2.5A4.4 4.4 0 0 1 20 9c0 6.1-8 11-8 11Z" />
        </svg>
      </button>
      <QuickShop product={p} />
    </article>
  );
}
