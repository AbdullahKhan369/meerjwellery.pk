"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { OrderView } from "./data";
import { formatDate, isMobile, normalizePhone } from "./format";
import OrderItems from "./OrderItems";
import Timeline from "./Timeline";
import Totals from "./Totals";

// stable ref: moves focus to the result when it appears, not on every keystroke
const focusOnce = (el: HTMLHeadingElement | null) => el?.focus();

export default function TrackForm({ initialOrder }: { initialOrder: string }) {
  const [orderNo, setOrderNo] = useState(initialOrder);
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState<{ order?: string; phone?: string }>({});
  const [message, setMessage] = useState("");
  const [order, setOrder] = useState<OrderView | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    const no = orderNo.trim().replace(/^#/, "");
    const found = {
      order: /^\d{1,15}$/.test(no) ? undefined : "Enter your order number, for example 1001",
      phone: isMobile(phone) ? undefined : "Enter the mobile number used for the order (03XXXXXXXXX)",
    };
    setErrors(found);
    setMessage("");
    setOrder(null);
    if (found.order || found.phone) {
      document.getElementById(found.order ? "order-no" : "track-phone")?.focus();
      return;
    }
    setLoading(true);
    try {
      const { data, error } = await createClient().rpc("track_order", { p_order_no: Number(no), p_phone: normalizePhone(phone) });
      if (error) throw error;
      if (data) setOrder(data as OrderView);
      else setMessage("No order matches that number and phone. Check both and try again.");
    } catch {
      setMessage("We couldn’t check your order. Check your connection and try again.");
    }
    setLoading(false);
  }

  return (
    <>
      <form onSubmit={submit} noValidate className="mt-8 space-y-5">
        <div>
          <label htmlFor="order-no" className="mb-1 block text-sm font-medium">Order number</label>
          <input id="order-no" className={`input ${errors.order ? "border-ruby" : ""}`} inputMode="numeric" autoComplete="off" required
            value={orderNo} onChange={e => setOrderNo(e.target.value)} aria-invalid={!!errors.order}
            aria-describedby={errors.order ? "order-error" : undefined} />
          {errors.order && <p id="order-error" className="mt-1 text-sm text-ruby">{errors.order}</p>}
        </div>
        <div>
          <label htmlFor="track-phone" className="mb-1 block text-sm font-medium">Mobile number</label>
          <input id="track-phone" className={`input ${errors.phone ? "border-ruby" : ""}`} type="tel" autoComplete="tel" required
            placeholder="03XXXXXXXXX" value={phone} onChange={e => setPhone(e.target.value)} aria-invalid={!!errors.phone}
            aria-describedby={errors.phone ? "phone-error" : undefined} />
          {errors.phone && <p id="phone-error" className="mt-1 text-sm text-ruby">{errors.phone}</p>}
        </div>
        <button type="submit" className="btn-dark w-full" disabled={loading}>{loading ? "Looking up your order" : "Track order"}</button>
      </form>

      <div role="status">{message && <p className="mt-6 text-ruby">{message}</p>}</div>

      {order && (
        <section aria-labelledby="result" className="mt-10 border-t border-ink/15 pt-8">
          <h2 id="result" ref={focusOnce} tabIndex={-1} className="text-3xl">Order #{order.order_no}</h2>
          <p className="mt-1 opacity-80">Placed {formatDate(order.created_at)}</p>
          <div className="mt-6"><Timeline status={order.status} /></div>
          <div className="mt-8 border-t border-ink/15 pt-4">
            <OrderItems items={order.items} />
            <div className="border-t border-ink/15 pt-4">
              <Totals subtotal={order.subtotal} discount={order.discount} fee={order.delivery_fee} total={order.total} />
            </div>
          </div>
        </section>
      )}
    </>
  );
}
