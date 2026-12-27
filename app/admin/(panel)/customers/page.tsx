import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { pkr } from "@/lib/money";
import Empty from "@/components/admin/orders/Empty";
import Pagination from "@/components/admin/orders/Pagination";
import Tabs from "@/components/admin/orders/Tabs";
import { REPEAT_RETURNS, groupCustomers, type CustomerOrder } from "@/components/admin/orders/customers";
import { fetchAll } from "@/components/admin/orders/fetchAll";
import { fmtDate, normalizePhone, one, pageNo, qs, telLink } from "@/components/admin/orders/format";

export const metadata = { title: "Customers" };
const SIZE = 25;
const PATH = "/admin/customers";
const SORTS = { recent: "Latest order", orders: "Most orders", spent: "Most spent", returns: "Most returns" } as const;
type Sort = keyof typeof SORTS;

export default async function CustomersPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { supabase } = await requireAdmin();
  const sp = await searchParams;
  const q = one(sp.q).trim().slice(0, 80);
  const flagged = one(sp.view) === "returners";
  const view = flagged ? "returners" : "";
  const sort: Sort = Object.hasOwn(SORTS, one(sp.sort)) ? (one(sp.sort) as Sort) : "recent";

  const rows = await fetchAll<CustomerOrder>((from, to) =>
    supabase.from("orders").select("phone, customer_name, city, total, status, created_at", { count: "exact" })
      .order("created_at", { ascending: false }).order("id").range(from, to));
  const all = groupCustomers(rows);

  const needle = q.toLowerCase();
  const digits = /^[+\d\s-]+$/.test(q) ? normalizePhone(q) : "";
  const found = all.filter(c => !q || (digits ? c.phone.includes(digits) : c.name.toLowerCase().includes(needle)));
  const returners = found.filter(c => c.returns >= REPEAT_RETURNS);
  const list = [...(flagged ? returners : found)];
  if (sort !== "recent") list.sort((a, b) => b[sort] - a[sort] || b.last.localeCompare(a.last));
  const page = Math.min(pageNo(sp.page), Math.max(1, Math.ceil(list.length / SIZE)));
  const keep = { q, view, sort: sort === "recent" ? "" : sort };

  return (
    <div className="space-y-5">
      <h1 className="text-3xl">Customers</h1>
      <Tabs label="Customer filter" tabs={[
        { label: "All", href: `${PATH}${qs({ ...keep, view: "" })}`, active: !flagged, count: found.length },
        { label: "Repeat returners", href: `${PATH}${qs({ ...keep, view: "returners" })}`, active: flagged, count: returners.length },
      ]} />
      <form key={qs(keep)} action={PATH} role="search" className="card grid gap-3 sm:grid-cols-[1fr_auto_auto] sm:items-end">
        {view && <input type="hidden" name="view" value={view} />}
        <label className="text-sm">Name or phone
          <input className="input mt-1" type="search" name="q" defaultValue={q} maxLength={80} />
        </label>
        <label className="text-sm">Sort by
          <select className="input mt-1" name="sort" defaultValue={sort}>
            {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
        <button className="btn-dark" type="submit">Apply</button>
      </form>
      <p className="text-sm text-ink/70">Grouped by mobile number. Spent counts delivered orders only. Repeat returner means {REPEAT_RETURNS} or more returns.</p>

      {list.length === 0 ? (
        <Empty title={q ? "No customer matches this search." : flagged ? "No repeat returners." : "No customers yet."}>
          {q ? <Link className="underline underline-offset-4" href={`${PATH}${qs({ view })}`}>Clear search</Link> : !flagged && "Customers appear after their first order."}
        </Empty>
      ) : (
        <ul className="space-y-2">
          {list.slice((page - 1) * SIZE, page * SIZE).map(c => (
            <li key={c.phone} className="card grid gap-3 md:grid-cols-[1.4fr_1.6fr_auto] md:items-center">
              <div className="min-w-0">
                <p className="break-words font-medium">{c.name}</p>
                <p className="text-sm"><a className="underline underline-offset-4" href={telLink(c.phone)}>{c.phone}</a>, {c.city}</p>
                {c.returns >= REPEAT_RETURNS && <p className="mt-1 inline-block rounded-full bg-ruby px-2.5 py-0.5 text-xs font-medium text-ivory">Repeat returner</p>}
              </div>
              <dl className="grid grid-cols-3 gap-2 text-sm tabular-nums">
                <div><dt className="text-ink/60">Orders</dt><dd>{c.orders}{c.cancelled > 0 && <span className="text-ink/60"> ({c.cancelled} cancelled)</span>}</dd></div>
                <div><dt className="text-ink/60">Spent</dt><dd>{pkr(c.spent)}</dd></div>
                <div><dt className="text-ink/60">Returns</dt><dd className={c.returns ? "font-medium text-ruby" : ""}>{c.returns}</dd></div>
              </dl>
              <div className="md:text-right">
                <Link className="btn-line" href={`/admin/orders${qs({ q: c.phone })}`} aria-label={`View orders of ${c.name}`}>View orders</Link>
                <p className="mt-1 text-xs text-ink/60">Last order {fmtDate(c.last)}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
      <Pagination page={page} total={list.length} size={SIZE} path={PATH} params={keep} />
    </div>
  );
}
