import { requireAdmin } from "@/lib/admin/auth";
import type { Order } from "@/lib/types";
import { csv } from "@/components/admin/orders/csv";
import { fetchAll } from "@/components/admin/orders/fetchAll";
import { dayInPK, fmtDateTime } from "@/components/admin/orders/format";
import { ordersQuery, parseFilters } from "@/components/admin/orders/query";
import { STATUS_LABEL } from "@/components/admin/orders/status";

type Row = Order & { order_items: { product_name: string; variant_name: string; qty: number }[] };

export async function GET(request: Request) {
  const { supabase } = await requireAdmin();
  const filters = parseFilters(Object.fromEntries(new URL(request.url).searchParams));
  const started = new Date().toISOString(); // orders placed mid-export cannot shift the pages
  const orders = await fetchAll<Row>((from, to) =>
    ordersQuery(supabase, filters, "*, order_items(product_name, variant_name, qty)", { count: "exact" })
      .lte("created_at", started)
      .order("created_at", { ascending: false }).order("id")
      .range(from, to));

  const body = csv([
    ["Order no", "Placed", "Status", "Name", "Phone", "City", "Address", "Items", "Subtotal", "Discount", "Delivery", "Total", "Coupon", "Customer note", "Admin note"],
    ...orders.map(o => [
      o.order_no, fmtDateTime(o.created_at), STATUS_LABEL[o.status], o.customer_name,
      o.phone.replace(/^(\d{4})(\d+)$/, "$1-$2"), // the dash stops spreadsheets dropping the leading 0
      o.city, o.address,
      o.order_items.map(i => `${i.qty} x ${i.product_name}${i.variant_name === "Standard" ? "" : ` (${i.variant_name})`}`).join("; "),
      o.subtotal, o.discount, o.delivery_fee, o.total, o.coupon_code, o.notes, o.admin_note,
    ]),
  ]);
  return new Response(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="orders-${dayInPK(new Date())}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
