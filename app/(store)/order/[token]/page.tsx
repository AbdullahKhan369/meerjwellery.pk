import Link from "next/link";
import { notFound } from "next/navigation";
import AutoWhatsApp from "@/components/store/checkout/AutoWhatsApp";
import Celebration from "@/components/store/checkout/Celebration";
import { getSettings, type OrderView } from "@/components/store/checkout/data";
import { formatDate, whatsappLink } from "@/components/store/checkout/format";
import OrderItems from "@/components/store/checkout/OrderItems";
import Totals from "@/components/store/checkout/Totals";
import { Shell } from "@/components/store/checkout/ui";
import { pkr } from "@/lib/money";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Your order", robots: { index: false, follow: false }, referrer: "no-referrer" as const };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function OrderPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!UUID.test(token)) notFound();

  const supabase = await createClient();
  const [{ data, error }, settings] = await Promise.all([
    supabase.rpc("get_order", { p_token: token }),
    getSettings().catch(() => null), // the order must still show if settings fail
  ]);
  if (error) throw new Error(`Could not load the order: ${error.message}`);
  if (!data) notFound();
  const order = data as OrderView;

  const fresh = order.status === "new";
  const closed = order.status === "cancelled" || order.status === "returned";
  const wa = !closed && whatsappLink(settings?.whatsapp,
    [`Hello, I placed order #${order.order_no}.`, ...(order.items ?? []).map(i => `- ${i.name}${i.variant ? ` (${i.variant})` : ""} x${i.qty}: ${pkr(i.unit_price * i.qty)}`), `Delivery: ${pkr(order.delivery_fee)}`, `Total: ${pkr(order.total)} (cash on delivery)`, "", "Can you please confirm my order?"].join("\n"));

  return (
    <Shell narrow>
      <header className="text-center">
        {fresh && <Celebration />}
        {fresh && wa && <AutoWhatsApp href={wa} token={token} />}
        <h1 className="mt-4 text-4xl text-balance sm:text-5xl">
          {fresh ? "Thank you, your order is in" : closed ? `This order was ${order.status}` : "Your order"}
        </h1>
        <p className="mt-4">
          Order <strong className="font-semibold">#{order.order_no}</strong>, placed {formatDate(order.created_at)}
        </p>
        {!closed && order.status !== "delivered" && (
          <p className="mx-auto mt-2 max-w-md opacity-80">
            Pay {pkr(order.total)} in cash when it arrives. Keep your order number to track it.
          </p>
        )}
      </header>

      <section aria-labelledby="items" className="mt-10 border-y border-ink/15 py-4">
        <h2 id="items" className="text-2xl">Order summary</h2>
        <div className="mt-2"><OrderItems items={order.items} /></div>
        <div className="border-t border-ink/15 pt-4">
          <Totals subtotal={order.subtotal} discount={order.discount} fee={order.delivery_fee} total={order.total} />
        </div>
      </section>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:justify-center">
        {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-dark">Send order on WhatsApp</a>}
        <Link href={`/track?order=${order.order_no}`} className="btn-line">Track this order</Link>
        <Link href="/shop" className="btn-line">Continue shopping</Link>
      </div>
    </Shell>
  );
}
