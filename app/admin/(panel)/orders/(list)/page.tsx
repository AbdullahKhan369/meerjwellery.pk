import Pending from "@/components/admin/orders/Pending";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { pkr } from "@/lib/money";
import type { Order } from "@/lib/types";
import Empty from "@/components/admin/orders/Empty";
import Pagination from "@/components/admin/orders/Pagination";
import StatusBadge from "@/components/admin/orders/StatusBadge";
import Tabs from "@/components/admin/orders/Tabs";
import { fmtDateTime, pageNo, qs } from "@/components/admin/orders/format";
import { ordersQuery, parseFilters } from "@/components/admin/orders/query";
import { STATUSES, STATUS_LABEL } from "@/components/admin/orders/status";

export const metadata = { title: "Orders" };
const SIZE = 25;
const PATH = "/admin/orders";

export default async function OrdersPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { supabase } = await requireAdmin();
  const sp = await searchParams;
  const f = parseFilters(sp);
  const keep = { status: f.status, q: f.q, from: f.from, to: f.to };

  const counts = await Promise.all(
    ["", ...STATUSES].map(s => ordersQuery(supabase, { ...f, status: s as typeof f.status }, "id", { count: "exact", head: true })));
  const failed = counts.find(c => c.error)?.error;
  if (failed) throw new Error(failed.message);
  const total = counts[f.status ? STATUSES.indexOf(f.status) + 1 : 0].count ?? 0;
  // Clamp first: asking the API for a range past the end is an error.
  const page = Math.min(pageNo(sp.page), Math.max(1, Math.ceil(total / SIZE)));

  const list = await ordersQuery(supabase, f, "*")
    .order("created_at", { ascending: false }).order("id")
    .range((page - 1) * SIZE, page * SIZE - 1);
  if (list.error) throw new Error(list.error.message);
  const orders = (list.data ?? []) as unknown as Order[];
  const filtered = Boolean(f.q || f.from || f.to);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl">Orders</h1>
        {/* a plain anchor: this is a file download, not a page */}
        <a className="btn-line" href={`${PATH}/export${qs(keep)}`}>Export CSV</a>
      </div>

      <Tabs label="Order status" tabs={["", ...STATUSES].map((s, i) => ({
        label: s ? STATUS_LABEL[s as keyof typeof STATUS_LABEL] : "All",
        href: `${PATH}${qs({ ...keep, status: s })}`,
        active: f.status === s,
        count: counts[i].count ?? 0,
      }))} />

      {/* key: refill the inputs when the URL changes */}
      <form key={qs(keep)} action={PATH} role="search" className="card grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_auto_auto_auto] lg:items-end">
        {f.status && <input type="hidden" name="status" value={f.status} />}
        <label className="text-sm sm:col-span-2 lg:col-span-1">Order number, phone or name
          <input className="input mt-1" type="search" name="q" defaultValue={f.q} maxLength={80} />
        </label>
        <label className="text-sm">From
          <input className="input mt-1" type="date" name="from" defaultValue={f.from} />
        </label>
        <label className="text-sm">To
          <input className="input mt-1" type="date" name="to" defaultValue={f.to} />
        </label>
        <div className="flex gap-2 sm:col-span-2 lg:col-span-1">
          <button className="btn-dark" type="submit">Search</button>
          {filtered && <Link className="btn-line" href={`${PATH}${qs({ status: f.status })}`}>Clear</Link>}
        </div>
      </form>

      {orders.length === 0 ? (
        <Empty title={filtered ? "No orders match this search." : f.status ? `No ${STATUS_LABEL[f.status].toLowerCase()} orders.` : "No orders yet."}>
          {filtered ? "Try a different number or name, or widen the dates." : !f.status && "New orders from the store will appear here."}
        </Empty>
      ) : (
        <>
          <ul className="space-y-2 md:hidden">
            {orders.map(o => (
              <li key={o.id}>
                <Link href={`${PATH}/${o.id}`} className="card block">
                  <span className="flex items-center justify-between gap-2"><strong>#{o.order_no}<Pending /></strong><StatusBadge status={o.status} /></span>
                  <span className="mt-1 block break-words">{o.customer_name}</span>
                  <span className="block text-sm text-ink/70">{o.phone}, {o.city}</span>
                  <span className="mt-2 flex justify-between text-sm"><span>{fmtDateTime(o.created_at)}</span><strong>{pkr(o.total)}</strong></span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="card hidden overflow-x-auto p-0 md:block">
            <table className="table">
              <thead><tr><th>Order</th><th>Placed</th><th>Customer</th><th>City</th><th>Status</th><th className="text-right">Total</th></tr></thead>
              <tbody>
                {orders.map(o => (
                  <tr key={o.id}>
                    <td><Link className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4" href={`${PATH}/${o.id}`}>#{o.order_no}<Pending /></Link></td>
                    <td>{fmtDateTime(o.created_at)}</td>
                    <td className="max-w-56 break-words">{o.customer_name}<br /><span className="text-ink/70">{o.phone}</span></td>
                    <td>{o.city}</td>
                    <td><StatusBadge status={o.status} /></td>
                    <td className="whitespace-nowrap text-right tabular-nums">{pkr(o.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      <Pagination page={page} total={total} size={SIZE} path={PATH} params={keep} />
    </div>
  );
}
