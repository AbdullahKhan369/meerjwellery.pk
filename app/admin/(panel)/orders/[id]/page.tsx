import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";
import { pkr } from "@/lib/money";
import type { Order, OrderStatus } from "@/lib/types";
import ActionButton from "@/components/admin/orders/ActionButton";
import ActionForm from "@/components/admin/orders/ActionForm";
import PackingSlip from "@/components/admin/orders/PackingSlip";
import PrintButton from "@/components/admin/orders/PrintButton";
import StatusBadge from "@/components/admin/orders/StatusBadge";
import { fmtDateTime, isUuid, qs, telLink, waLink } from "@/components/admin/orders/format";
import { ACTION_LABEL, NEXT, STATUS_LABEL, isFinal } from "@/components/admin/orders/status";
import { deleteOrder, saveCustomer, saveNote, setStatus } from "../actions";

export const metadata = { title: "Order" };
type Item = { id: string; product_name: string; variant_name: string; unit_price: number; qty: number };

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { supabase } = await requireAdmin();
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const [orderRes, settingsRes] = await Promise.all([
    supabase.from("orders").select("*, order_items(*)").eq("id", id).maybeSingle(),
    supabase.from("settings").select("store_name").eq("id", 1).single(),
  ]);
  if (orderRes.error) throw new Error(orderRes.error.message);
  if (settingsRes.error) throw new Error(settingsRes.error.message);
  if (!orderRes.data) notFound();
  const order = orderRes.data as Order & { order_items: Item[] };
  const items = order.order_items;
  const store = settingsRes.data.store_name as string;

  const history = await supabase.from("orders").select("status", { count: "exact" }).eq("phone", order.phone).neq("id", order.id);
  if (history.error) throw new Error(history.error.message);
  const earlier = history.count ?? 0;
  const returns = (history.data as { status: OrderStatus }[]).filter(o => o.status === "returned").length + (order.status === "returned" ? 1 : 0);

  const lines = items.map(i => `${i.qty} x ${i.product_name}${i.variant_name === "Standard" ? "" : ` (${i.variant_name})`}`).join("\n");
  const message = order.status === "new" || order.status === "confirmed"
    ? `Assalam o Alaikum ${order.customer_name}, this is ${store}. Please confirm your order #${order.order_no}:\n${lines}\nTotal: ${pkr(order.total)} (cash on delivery)\nAddress: ${order.address}, ${order.city}\nReply YES to confirm.`
    : `Assalam o Alaikum ${order.customer_name}, this is ${store}, about your order #${order.order_no}.`;

  return (
    <div className="space-y-5">
      <Link href="/admin/orders" className="inline-flex min-h-11 items-center text-sm underline underline-offset-4">Back to orders</Link>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-3xl">Order #{order.order_no}</h1>
        <StatusBadge status={order.status} />
        <p className="w-full text-sm text-ink/70">Placed {fmtDateTime(order.created_at)}</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {NEXT[order.status].map(to => (
          <ActionButton key={`${order.status}-${to}`} label={ACTION_LABEL[to]} action={setStatus.bind(null, order.id, order.status, to)}
            className={isFinal(to) ? "btn border border-ruby text-ruby" : "btn-gold"}
            confirm={isFinal(to) ? {
              title: `${ACTION_LABEL[to]} #${order.order_no}?`,
              body: `This is final: the order cannot be reopened. The items go back into stock${to === "cancelled" && order.coupon_code ? " and the coupon use is given back" : ""}.`,
              yes: ACTION_LABEL[to],
            } : undefined} />
        ))}
        {isFinal(order.status) && <p className="text-sm">This order is {STATUS_LABEL[order.status].toLowerCase()} and closed. Its stock has been returned.</p>}
        <PrintButton />
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr] lg:items-start">
        <div className="space-y-5">
          <section className="card" aria-labelledby="items">
            <h2 id="items" className="text-xl">Items</h2>
            <ul className="mt-2 divide-y divide-ink/10">
              {items.map(i => (
                <li key={i.id} className="flex justify-between gap-3 py-3">
                  <span className="min-w-0 break-words">{i.product_name}
                    <span className="block text-sm text-ink/70">{i.variant_name}, {i.qty} at {pkr(i.unit_price)}</span>
                  </span>
                  <span className="whitespace-nowrap tabular-nums">{pkr(i.unit_price * i.qty)}</span>
                </li>
              ))}
            </ul>
            <dl className="space-y-1 border-t border-ink/10 pt-3 text-sm tabular-nums">
              <div className="flex justify-between"><dt>Subtotal</dt><dd>{pkr(order.subtotal)}</dd></div>
              {(order.discount > 0 || order.coupon_code) && (
                <div className="flex justify-between"><dt>Discount{order.coupon_code && ` (${order.coupon_code})`}</dt><dd>- {pkr(order.discount)}</dd></div>
              )}
              <div className="flex justify-between"><dt>Delivery</dt><dd>{order.delivery_fee ? pkr(order.delivery_fee) : "Free"}</dd></div>
              <div className="flex justify-between border-t border-ink/10 pt-2 text-base font-semibold"><dt>Total</dt><dd>{pkr(order.total)}</dd></div>
            </dl>
          </section>

          <section className="card" aria-labelledby="note">
            <h2 id="note" className="text-xl">Notes</h2>
            {order.notes && <p className="mt-2 break-words text-sm"><strong>From the customer:</strong> {order.notes}</p>}
            <ActionForm action={saveNote.bind(null, order.id)} submit="Save note" className="mt-3 space-y-3">
              <label className="block text-sm">Admin note (the customer never sees this)
                <textarea key={order.admin_note} className="input mt-1 py-2" name="admin_note" rows={3} maxLength={1000} defaultValue={order.admin_note ?? ""} />
              </label>
            </ActionForm>
          </section>
        </div>

        <section className="card" aria-labelledby="customer">
          <h2 id="customer" className="text-xl">Customer</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            <a className="btn-line" href={telLink(order.phone)}>Call {order.phone}</a>
            <a className="btn-dark" href={waLink(order.phone, message)} target="_blank" rel="noopener noreferrer">WhatsApp</a>
          </div>
          <p className="mt-3 text-sm">
            {earlier === 0 ? "First order from this number." : (
              <Link className="underline underline-offset-4" href={`/admin/orders${qs({ q: order.phone })}`}>{earlier} other {earlier === 1 ? "order" : "orders"} from this number</Link>
            )}
          </p>
          {returns > 0 && <p className="mt-1 text-sm font-medium text-ruby">{returns} returned {returns === 1 ? "order" : "orders"}{returns > 1 ? ": call before dispatch." : "."}</p>}
          <ActionForm action={saveCustomer.bind(null, order.id)} submit="Save details" className="mt-4 space-y-3">
            <label className="block text-sm">Name
              <input className="input mt-1" key={order.customer_name} name="name" required minLength={2} maxLength={80} defaultValue={order.customer_name} />
            </label>
            <label className="block text-sm">Mobile number
              <input className="input mt-1" key={order.phone} name="phone" type="tel" required maxLength={20} defaultValue={order.phone} />
            </label>
            <label className="block text-sm">City
              <input className="input mt-1" key={order.city} name="city" required minLength={2} maxLength={60} defaultValue={order.city} />
            </label>
            <label className="block text-sm">Address
              <textarea className="input mt-1 py-2" key={order.address} name="address" rows={3} required minLength={8} maxLength={300} defaultValue={order.address} />
            </label>
          </ActionForm>
        </section>
      </div>

      <div className="mt-10 print:hidden">
        <ActionButton label="Delete order" className="btn bg-ruby text-ivory" action={deleteOrder.bind(null, order.id)}
          confirm={{ title: `Delete order #${order.order_no}?`, body: "This removes the order for good. It cannot be undone.", yes: "Delete order" }} />
      </div>
      <PackingSlip order={order} items={items} store={store} />
    </div>
  );
}
