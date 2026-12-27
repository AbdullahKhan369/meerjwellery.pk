"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { cart } from "@/lib/cart";
import { pkr } from "@/lib/money";
import { createClient } from "@/lib/supabase/client";
import { deliveryFee as feeFor, isMobile, normalizePhone } from "./format";
import FreeDelivery from "./FreeDelivery";
import Totals from "./Totals";
import { EmptyState, Skeleton } from "./ui";
import { useHydrated } from "./useHydrated";
import { useLiveCart } from "./useLiveCart";

type Values = { name: string; phone: string; city: string; address: string; notes: string };
type Errors = Partial<Record<keyof Values, string>>;
type Coupon = { code: string; subtotal: number; discount: number | null; failed?: boolean };

const EMPTY: Values = { name: "", phone: "", city: "", address: "", notes: "" };

/** Same limits and wording as place_order, so the customer hears it before sending. */
function validate(v: Values): Errors {
  const e: Errors = {};
  const len = (s: string) => s.trim().length;
  if (len(v.name) < 2 || len(v.name) > 80) e.name = "Enter your name";
  if (!isMobile(v.phone)) e.phone = "Enter a valid mobile number (03XXXXXXXXX)";
  if (len(v.city) < 2 || len(v.city) > 60) e.city = "Enter your city";
  if (len(v.address) < 8 || len(v.address) > 300) e.address = "Enter your full address";
  if (v.notes.length > 500) e.notes = "Note is too long";
  return e;
}

export default function CheckoutForm({ deliveryFee, freeOver }: { deliveryFee: number; freeOver: number | null }) {
  const router = useRouter();
  const hydrated = useHydrated();
  const { lines, subtotal, checking, blocked, failed, refresh } = useLiveCart();

  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState("");
  const [sending, setSending] = useState(false);
  const [placed, setPlaced] = useState<string | null>(null);
  const lock = useRef(false); // blocks a second submit before React re-renders the disabled button

  const [codeInput, setCodeInput] = useState("");
  const [applied, setApplied] = useState("");
  const [coupon, setCoupon] = useState<Coupon | null>(null);
  const [couponNote, setCouponNote] = useState("");
  const [attempt, setAttempt] = useState(0);

  // Re-price the coupon whenever the code or the subtotal changes.
  useEffect(() => {
    if (!applied || !subtotal) return;
    let stale = false;
    (async () => {
      let next: Coupon;
      try {
        const { data, error } = await createClient().rpc("coupon_discount", { p_code: applied, p_subtotal: subtotal });
        if (error) throw error;
        next = { code: applied, subtotal, discount: data as number | null };
      } catch {
        next = { code: applied, subtotal, discount: null, failed: true };
      }
      if (!stale) setCoupon(next);
    })();
    return () => { stale = true; };
  }, [applied, subtotal, attempt]);

  if (placed) {
    return (
      <div role="status" className="py-16 text-center">
        <p className="text-2xl">Order placed. Opening your confirmation&hellip;</p>
        <Link href={`/order/${placed}`} className="btn-dark mt-8">View your order</Link>
      </div>
    );
  }
  if (!hydrated) return <Skeleton label="Loading your bag" />;
  if (!lines.length) return <EmptyState title="Your bag is empty" text="Add a piece to your bag, then come back to check out." />;

  const current = applied && coupon?.code === applied && coupon.subtotal === subtotal ? coupon : null;
  const couponPending = !!applied && !current && subtotal > 0;
  const discount = current?.discount ?? 0;
  const fee = feeFor(subtotal, discount, deliveryFee, freeOver);
  const total = subtotal - discount + fee;

  const set = (key: keyof Values) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setValues(v => ({ ...v, [key]: e.target.value }));
    setErrors(x => ({ ...x, [key]: undefined }));
  };

  const applyCoupon = () => {
    const code = codeInput.trim().toUpperCase();
    if (!code) return;
    setCouponNote("");
    setCoupon(null);
    setApplied(code);
    setAttempt(n => n + 1);
  };
  const clearCoupon = () => { setApplied(""); setCoupon(null); setCodeInput(""); setCouponNote(""); };

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (lock.current || checking || blocked || couponPending) return;
    setFormError("");

    const found = validate(values);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      (e.currentTarget.elements.namedItem(first) as HTMLElement | null)?.focus();
      return;
    }
    if (codeInput.trim() && codeInput.trim().toUpperCase() !== applied) {
      setCouponNote("Tap Apply to use this code, or clear the box.");
      document.getElementById("coupon")?.focus();
      return;
    }

    lock.current = true;
    setSending(true);
    try {
      const { data, error } = await createClient().rpc("place_order", {
        p: {
          name: values.name.trim(),
          phone: normalizePhone(values.phone),
          city: values.city.trim(),
          address: values.address.trim(),
          notes: values.notes.trim(),
          // if the preview call failed, still send the code and let the database decide
          coupon: discount > 0 || current?.failed ? applied : null,
          items: lines.map(l => ({ variant_id: l.variant_id, qty: l.qty })),
        },
      });
      if (error) {
        // P0001 = a message raised on purpose by the database, written for the customer.
        if (error.code !== "P0001") throw error;
        setFormError(error.message);
        refresh(); // stock or price may be why it failed
        if (applied) setAttempt(n => n + 1);
      } else {
        const { token } = data as { order_no: number; token: string; total: number };
        setPlaced(token);
        cart.clear();
        router.replace(`/order/${token}`);
        return; // stay locked
      }
    } catch {
      setFormError("We couldn’t confirm your order. Check your connection. If you’re not sure it went through, contact us before trying again.");
    }
    lock.current = false;
    setSending(false);
  }

  const field = (key: keyof Values, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <label htmlFor={key} className="mb-1 block text-sm font-medium">{label}</label>
      <input id={key} name={key} value={values[key]} onChange={set(key)} required
        className={`input ${errors[key] ? "border-ruby" : ""}`} aria-invalid={!!errors[key]}
        aria-describedby={errors[key] ? `${key}-error` : undefined} {...props} />
      {errors[key] && <p id={`${key}-error`} className="mt-1 text-sm text-ruby">{errors[key]}</p>}
    </div>
  );

  return (
    <form onSubmit={submit} noValidate className="mt-8 grid items-start gap-10 lg:grid-cols-[1fr_26rem]">
      <fieldset disabled={sending} className="min-w-0 space-y-5">
        <legend className="mb-4 font-display text-2xl">Delivery details</legend>
        {field("name", "Full name", { autoComplete: "name", maxLength: 80 })}
        {field("phone", "Mobile number", { type: "tel", inputMode: "tel", autoComplete: "tel", placeholder: "03XXXXXXXXX", maxLength: 20 })}
        {field("city", "City", { autoComplete: "address-level2", maxLength: 60 })}
        {field("address", "Full address", { autoComplete: "street-address", placeholder: "House, street, area", maxLength: 300 })}
        <div>
          <label htmlFor="notes" className="mb-1 block text-sm font-medium">Order notes (optional)</label>
          <textarea id="notes" name="notes" rows={3} maxLength={500} value={values.notes} onChange={set("notes")} className="input py-2" />
        </div>
      </fieldset>

      <section aria-labelledby="summary" className="min-w-0 rounded-2xl bg-ink p-5 text-ivory sm:p-7 lg:sticky lg:top-24">
        <h2 id="summary" className="text-2xl text-champagne">Your order</h2>
        <ul className="mt-4 divide-y divide-ivory/15">
          {lines.map(l => (
            <li key={l.variant_id} className="flex justify-between gap-4 py-3 text-sm">
              <span className="min-w-0 break-words">
                {l.name}{l.variant !== "Standard" && ` (${l.variant})`} &times; {l.qty}
                {l.unavailable && <span className="block text-champagne">Not available</span>}
              </span>
              <span className="shrink-0 tabular-nums">{pkr(l.price * l.qty)}</span>
            </li>
          ))}
        </ul>
        <Link href="/cart" className="inline-block min-h-11 content-center text-sm underline underline-offset-4">Edit bag</Link>

        <div className="mt-3 border-t border-ivory/15 pt-4">
          <label htmlFor="coupon" className="mb-1 block text-sm">Coupon code</label>
          <div className="flex gap-2">
            <input id="coupon" value={codeInput} disabled={sending} autoCapitalize="characters" autoComplete="off"
              className="input min-w-0 flex-1 text-ink uppercase" aria-describedby="coupon-status"
              onChange={e => { setCodeInput(e.target.value); setCouponNote(""); }}
              onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); applyCoupon(); } }} />
            <button type="button" className="btn-line min-h-11" disabled={sending || !codeInput.trim()} onClick={applyCoupon}>Apply</button>
          </div>
          <p id="coupon-status" role="status" className="mt-2 text-sm text-champagne">
            {couponNote
              || (couponPending && "Checking your code")
              || (current?.failed && "We couldn’t check that code. Tap Apply to try again.")
              || (current && current.discount === null && "That code isn’t valid for this order.")
              || (current?.discount != null && `${current.code} applied. You save ${pkr(current.discount)}.`)}
          </p>
          {applied && (
            <button type="button" className="min-h-11 text-sm underline underline-offset-4" disabled={sending} onClick={clearCoupon}>
              Remove code
            </button>
          )}
        </div>

        <div className="mt-4 space-y-4">
          <Totals subtotal={subtotal} discount={discount} fee={fee} total={total} code={current?.code} />
          {freeOver != null && fee > 0 && (
            <div className="rounded-lg bg-ivory p-3 text-ink">
              <FreeDelivery subtotal={subtotal - discount} freeOver={freeOver} fee={deliveryFee} />
            </div>
          )}
          {failed && <p className="text-sm">We couldn&rsquo;t check current prices. The final total is confirmed when you order.</p>}
          {blocked && (
            <p role="alert" className="rounded-lg bg-ivory p-3 text-sm text-ruby">
              Some items can&rsquo;t be ordered as they are. <Link href="/cart" className="underline">Update your bag</Link>.
            </p>
          )}
          <div role="alert">
            {formError && <p className="rounded-lg bg-ivory p-3 text-sm text-ruby">{formError}</p>}
          </div>
          <button type="submit" className="btn-gold w-full" disabled={sending || checking || blocked || couponPending}>
            {sending ? "Placing your order" : checking ? "Checking stock" : `Place order, ${pkr(total)}`}
          </button>
          <p className="text-center text-sm opacity-80">Cash on delivery. You pay when your parcel arrives.</p>
        </div>
      </section>
    </form>
  );
}
