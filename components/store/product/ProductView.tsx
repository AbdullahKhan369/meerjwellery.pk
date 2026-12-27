"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { cart, useCart } from "@/lib/cart";
import { pkr } from "@/lib/money";
import type { Product } from "@/lib/types";
import Gallery from "./Gallery";
import WishButton from "./WishButton";
import { flyToBag } from "./fly";
import { imagesFor } from "./images";

type Props = { product: Product; url: string; whatsapp: string | null; rating: ReactNode; children: ReactNode };

export default function ProductView({ product: p, url, whatsapp, rating, children }: Props) {
  const variants = p.variants ?? [];
  const [variantId, setVariantId] = useState((variants.find(v => v.stock > 0) ?? variants[0])?.id);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState("");
  const [barVisible, setBarVisible] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  const addButton = useRef<HTMLDivElement>(null);
  const items = useCart();

  const variant = variants.find(v => v.id === variantId) ?? variants[0];
  const images = imagesFor(p.product_images ?? [], variant?.id);
  const price = p.sale_price ?? p.price;
  const stock = variant?.stock ?? 0;
  const inBag = items.find(i => i.variant_id === variant?.id)?.qty ?? 0;
  // cart.add caps at 20 but knows nothing about stock, so what is already in the bag is subtracted here.
  const room = Math.max(0, Math.min(20, stock) - inBag);
  const count = Math.max(1, Math.min(qty, room));
  const showPicker = variants.length > 1 || (!!variant && variant.name !== "Standard");
  const label = stock === 0 ? "Sold out" : room === 0 ? "All available are in your bag" : "Add to bag";

  // The mobile bar appears when the main button is off screen, and steps aside for the footer.
  useEffect(() => {
    const main = addButton.current;
    if (!main) return;
    const footer = document.querySelector("footer");
    let mainSeen = true, footerSeen = false;
    const io = new IntersectionObserver(entries => {
      for (const e of entries) {
        if (e.target === main) mainSeen = e.intersectionRatio >= 0.95;
        else footerSeen = e.isIntersecting;
      }
      setBarVisible(!mainSeen && !footerSeen);
    }, { threshold: [0, 0.95], rootMargin: '-60px 0px 0px' });
    io.observe(main);
    if (footer) io.observe(footer);
    return () => io.disconnect();
  }, []);

  function add() {
    if (!variant || room === 0) return;
    const image = images[0]?.url ?? "";
    cart.add({ variant_id: variant.id, qty: count, name: p.name, variant: variant.name, price, image, slug: p.slug });
    setAdded(`Added ${count} × ${p.name} to your bag.`);
    setQty(1);
    flyToBag(frame.current, image);
  }

  const enquiry = whatsapp
    ? `https://wa.me/${whatsapp}?text=${encodeURIComponent(
        `Hello, I have a question about ${p.name}${showPicker && variant ? ` (${variant.name})` : ""}.\n${url}`)}`
    : null;

  return (
    <div className="piece-view grid gap-8 md:grid-cols-2 md:items-start lg:gap-14">
      <Gallery key={variant?.id} images={images} name={p.name} frame={frame} />

      <div className="min-w-0">
        <h1 className="text-3xl leading-tight break-words md:text-4xl">{p.name}</h1>
        {rating}
        <p className="mt-3 flex flex-wrap items-baseline gap-x-3">
          <span className={`text-2xl font-medium ${p.sale_price ? "text-ruby" : ""}`}>{pkr(price)}</span>
          {p.sale_price !== null && (
            <>
              <s className="opacity-60"><span className="sr-only">Was </span>{pkr(p.price)}</s>
              <span className="text-sm text-ruby">Save {pkr(p.price - p.sale_price)}</span>
            </>
          )}
        </p>

        {showPicker && (
          <fieldset className="mt-6">
            <legend className="mb-2 text-sm">Option: <span className="font-medium">{variant?.name}</span></legend>
            <div className="flex flex-wrap gap-2">
              {variants.map(v => (
                <label key={v.id} className="cursor-pointer">
                  <input type="radio" name="variant" value={v.id} checked={v.id === variant?.id} className="peer sr-only"
                    onChange={() => { setVariantId(v.id); setQty(1); setAdded(""); }} />
                  <span className={`flex min-h-11 items-center rounded-full border border-ink/25 px-4 text-sm peer-checked:border-emerald peer-checked:bg-emerald peer-checked:text-ivory peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold ${v.stock === 0 ? "border-dashed" : ""}`}>
                    <span className={v.stock === 0 ? "line-through" : ""}>{v.name}</span>
                    {v.stock === 0 && <span className="ml-2 text-xs">Sold out</span>}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        )}

        {stock > 0 && stock <= 5 && <p className="mt-4 text-sm">Only {stock} left in stock.</p>}

        {room > 0 && (
          <div className="mt-6 flex items-center gap-4">
            <span className="text-sm" id="qty-label">Quantity</span>
            <div role="group" aria-labelledby="qty-label" className="flex items-center rounded-full border border-ink/25">
              <button type="button" className="size-11 text-xl disabled:opacity-30" onClick={() => setQty(count - 1)} disabled={count <= 1} aria-label="Decrease quantity">−</button>
              <output className="w-8 text-center tabular-nums">{count}</output>
              <button type="button" className="size-11 text-xl disabled:opacity-30" onClick={() => setQty(count + 1)} disabled={count >= room} aria-label="Increase quantity">+</button>
            </div>
          </div>
        )}

        <div ref={addButton} className="mt-4">
          <button type="button" className="btn-dark w-full" onClick={add} disabled={room === 0}>{label}</button>
          {room > 0 && <p className="mt-3 text-center text-sm">Cash on delivery across Pakistan</p>}
        </div>
        <p role="status" className="mt-2 min-h-6 text-sm">
          {added || (inBag > 0 ? `${inBag} in your bag.` : "")}{" "}
          {(added || inBag > 0) && <Link href="/cart" className="underline">View bag</Link>}
        </p>

        <div className="mt-2 grid gap-2">
          {enquiry && <a href={enquiry} target="_blank" rel="noopener noreferrer" className="btn-line">Ask on WhatsApp</a>}
          <WishButton productId={p.id} />
        </div>

        {children}
      </div>

      <div inert={!barVisible}
        className={`fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-ink/10 bg-ivory px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] transition-transform duration-300 md:hidden ${barVisible ? "translate-y-0" : "translate-y-full"}`}>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm">{showPicker && variant ? variant.name : p.name}</p>
          <p className="font-medium">{pkr(price)}</p>
          {inBag > 0 && <Link className="inline-block py-1 text-xs underline underline-offset-4" href="/cart">{inBag} in bag · View bag</Link>}
        </div>
        <button type="button" className="btn-dark shrink-0" onClick={add} disabled={room === 0}>
          {room === 0 && stock > 0 ? "In your bag" : label}
        </button>
      </div>
    </div>
  );
}
