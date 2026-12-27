"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { cart, useCart } from "@/lib/cart";
import { pkr } from "@/lib/money";
import type { Product } from "@/lib/types";
import { imagesFor } from "./images";

export default function QuickShop({ product: p }: { product: Product }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [selected, select] = useState("");
  const [photo, setPhoto] = useState(0);
  const [added, setAdded] = useState(false);
  const variants = (p.variants ?? []).filter(v => v.is_active).sort((a,b) => a.sort_order - b.sort_order);
  const variant = variants.find(v => v.id === selected) ?? variants.find(v => v.stock > 0) ?? variants[0];
  const images = imagesFor([...(p.product_images ?? [])].sort((a,b) => a.sort_order - b.sort_order), variant?.id);
  const current = images[photo] ?? images[0];
  const qty = useCart().find(i => i.variant_id === variant?.id)?.qty ?? 0;
  const price = p.sale_price ?? p.price;
  const available = variant && qty < Math.min(20, variant.stock);
  const choose = variants.length > 1;
  function show() {
    setPhoto(0);
    setAdded(false);
    setOpen(true);
    dialog.current?.showModal();
    dialog.current?.scrollTo(0,0);
  }
  function add() {
    if (!available || !variant) return;
    cart.add({ variant_id: variant.id, qty: 1, name: p.name, variant: variant.name,
      price, image: images[0]?.url ?? "", slug: p.slug });
    setAdded(true);
  }
  return (
    <div className="quick">
      <div className="quick-actions">
        <button type="button" aria-haspopup="dialog" onClick={show}>Quick view</button>
        {added && qty > 0 && !open ? <Link href="/cart">View bag</Link> :
          !!variant?.stock && <button type="button" onClick={choose ? show : add} disabled={!choose && !available}>
            {choose ? "Options" : available ? "+ Add" : "In bag"}
          </button>}
      </div>
      <dialog ref={dialog} className="quick-sheet" aria-label={p.name}
        onClose={() => setOpen(false)} onClick={e => { if (e.target === e.currentTarget) dialog.current?.close(); }}>
        {open && <div>
          <header><span>Quick view</span><button type="button" aria-label="Close preview" onClick={() => dialog.current?.close()}>×</button></header>
          {current && <div className="quick-photo">
            <img src={current.url} alt={current.alt || p.name}/>
            {images.length > 1 && <>
              <button type="button" aria-label="Previous photo" onClick={() => setPhoto((photo + images.length - 1) % images.length)}>‹</button>
              <button type="button" aria-label="Next photo" onClick={() => setPhoto((photo + 1) % images.length)}>›</button>
            </>}
          </div>}
          <h2>{p.name}</h2>
          <p>{pkr(price)} {p.sale_price != null && <s className="opacity-60">{pkr(p.price)}</s>}</p>
          {choose && <label className="mt-3 block text-sm">Choose option
            <select className="input mt-1" value={variant.id} onChange={e => { select(e.target.value); setPhoto(0); setAdded(false); }}>
              {variants.map(v => <option key={v.id} value={v.id} disabled={!v.stock}>{v.name}{!v.stock && " · Sold out"}</option>)}
            </select>
          </label>}
          {!choose && variant && variant.name !== "Standard" && <p>{variant.name}</p>}
          <div className="quick-buy">
            <button type="button" className="btn-dark w-full" onClick={add} disabled={!available}>
              {!variant?.stock ? "Sold out" : available ? "Add to bag" : "All available in bag"}
            </button>
            {qty > 0 && <Link href="/cart" onClick={() => dialog.current?.close()}>{qty} in bag · View bag</Link>}
          </div>
          <Link href={`/product/${p.slug}`} onClick={() => dialog.current?.close()}>View full details →</Link>
        </div>}
      </dialog>
    </div>
  );
}
