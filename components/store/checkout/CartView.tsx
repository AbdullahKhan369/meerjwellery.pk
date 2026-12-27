"use client";
import Link from "next/link";
import { useState } from "react";
import { cart, type CartItem } from "@/lib/cart";
import { pkr } from "@/lib/money";
import FreeDelivery from "./FreeDelivery";
import { EmptyState, Skeleton } from "./ui";
import { useHydrated } from "./useHydrated";
import { useLiveCart, type Line } from "./useLiveCart";

export default function CartView({ deliveryFee, freeOver }: { deliveryFee: number; freeOver: number | null }) {
  const hydrated = useHydrated();
  const { lines, subtotal, checking, blocked, failed } = useLiveCart();
  const [removed, setRemoved] = useState<CartItem | null>(null);

  if (!hydrated) return <Skeleton label="Loading your bag" />;

  const remove = (line: Line) => {
    // keep only the stored fields, so Undo puts back exactly what was there
    const { unavailable: _u, maxQty: _m, priceChanged: _p, ...item } = line;
    setRemoved(item);
    cart.remove(line.variant_id);
  };

  return (
    <>
      <div aria-live="polite">
        {removed && !lines.some(l => l.variant_id === removed.variant_id) && (
          <p className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-md bg-emerald/10 px-4 py-2">
            <span>Removed {removed.name}</span>
            <button type="button" className="min-h-11 font-medium underline underline-offset-4"
              onClick={() => { cart.add(removed); setRemoved(null); }}>Undo</button>
          </p>
        )}
      </div>

      {!lines.length ? (
        <EmptyState title="Your bag is empty" text="Pieces you add will wait here on this device." />
      ) : (
        <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_22rem]">
          <ul className="divide-y divide-ink/15 border-y border-ink/15">
            {lines.map(l => (
              <li key={l.variant_id} className="flex gap-4 py-5">
                <Link href={`/product/${l.slug}`} tabIndex={-1} aria-hidden
                  className="aspect-[4/5] w-24 shrink-0 self-start overflow-hidden rounded-md bg-emerald/10 sm:w-28">
                  {l.image && <img src={l.image} alt="" className="size-full object-cover" />}
                </Link>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap justify-between gap-x-4">
                    <h2 className="text-lg leading-snug break-words">
                      <Link href={`/product/${l.slug}`}>{l.name}</Link>
                    </h2>
                    <p className="font-medium tabular-nums">{pkr(l.price * l.qty)}</p>
                  </div>
                  <p className="text-sm opacity-70">
                    {l.variant !== "Standard" && `${l.variant}, `}{pkr(l.price)} each
                  </p>
                  {l.priceChanged && <p className="mt-1 text-sm">The price changed since you added this.</p>}
                  {l.unavailable
                    ? <p className="mt-1 text-sm text-ruby">Sold out or no longer available. Remove it to check out.</p>
                    : l.qty > l.maxQty && (
                      <p className="mt-1 text-sm text-ruby">
                        Only {l.maxQty} left.{" "}
                        <button type="button" className="min-h-11 underline" onClick={() => cart.setQty(l.variant_id, l.maxQty)}>
                          Change to {l.maxQty}
                        </button>
                      </p>
                    )}
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3">
                    {!l.unavailable ? (
                      <div role="group" aria-label={`Quantity of ${l.name}`} className="flex items-center rounded-full border border-ink/25">
                        <button type="button" className="size-11 text-xl disabled:opacity-30" aria-label="Decrease quantity"
                          disabled={l.qty <= 1} onClick={() => cart.setQty(l.variant_id, l.qty - 1)}>&minus;</button>
                        <span className="min-w-8 text-center tabular-nums" aria-live="polite">{l.qty}</span>
                        <button type="button" className="size-11 text-xl disabled:opacity-30" aria-label="Increase quantity"
                          disabled={l.qty >= l.maxQty} onClick={() => cart.setQty(l.variant_id, l.qty + 1)}>+</button>
                      </div>
                    ) : <span />}
                    <button type="button" className="min-h-11 text-sm underline underline-offset-4" onClick={() => remove(l)}
                      aria-label={`Remove ${l.name}`}>Remove</button>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <aside aria-label="Summary" className="bag-summary h-fit space-y-5 lg:sticky lg:top-24">
            <h2 className="text-3xl">Bag summary</h2>
            <FreeDelivery subtotal={subtotal} freeOver={freeOver} fee={deliveryFee} />
            <div className="flex justify-between text-xl font-semibold tabular-nums">
              <span>Subtotal</span><span aria-live="polite">{pkr(subtotal)}</span>
            </div>
            <p className="text-sm opacity-70">
              {deliveryFee === 0 ? "Delivery is free." : "Delivery and any coupon are worked out at checkout."} Pay cash on delivery.
            </p>
            {failed && <p role="status" className="text-sm">We couldn&rsquo;t check current prices. They are confirmed when you order.</p>}
            {checking || blocked ? (
              <button type="button" className="btn-dark w-full" disabled>{checking ? "Checking stock" : "Fix the items above"}</button>
            ) : (
              <Link href="/checkout" className="btn-dark w-full">Checkout</Link>
            )}
            <Link href="/shop" className="block min-h-11 content-center text-center text-sm underline underline-offset-4">Continue shopping</Link>
          </aside>
        </div>
      )}
    </>
  );
}
