import { pkr } from "@/lib/money";
import type { Order } from "@/lib/types";
import { fmtDate } from "./format";
import "./slip.css";

type Item = { id: string; product_name: string; variant_name: string; qty: number };
export default function PackingSlip({ order, items, store }: { order: Order; items: Item[]; store: string }) {
  return (
    <section className="packing-slip" aria-hidden="true">
      <p style={{ fontSize: "18pt", fontWeight: 600 }}>{store}</p>
      <p>Order #{order.order_no}, {fmtDate(order.created_at)}</p>
      <div style={{ margin: "14px 0", border: "2px solid #000", padding: 10, overflowWrap: "anywhere" }}>
        <p style={{ fontWeight: 600, fontSize: "14pt" }}>{order.customer_name}</p>
        <p>{order.phone}</p>
        <p>{order.address}</p>
        <p style={{ fontWeight: 600 }}>{order.city}</p>
      </div>
      <table>
        <thead><tr><th>Item</th><th>Option</th><th>Qty</th></tr></thead>
        <tbody>{items.map(i => <tr key={i.id}><td>{i.product_name}</td><td>{i.variant_name}</td><td>{i.qty}</td></tr>)}</tbody>
      </table>
      <p style={{ marginTop: 14, fontSize: "14pt", fontWeight: 600 }}>Cash on delivery: {pkr(order.total)}</p>
      {order.notes && <p style={{ marginTop: 8, overflowWrap: "anywhere" }}>Customer note: {order.notes}</p>}
    </section>
  );
}
