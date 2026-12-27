import Link from "next/link";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/admin/auth";
import { pkr } from "@/lib/money";

const PKT = 5 * 3600_000; // Pakistan is UTC+5 all year
const DAY = 86_400_000;
const PAGE = 1000; // Supabase's default row cap

type Sale = { total: number; status: string; created_at: string };
type Waiting = { id: string; order_no: number; customer_name: string; city: string; total: number; created_at: string };
type Low = { id: string; name: string; stock: number; products: { name: string } };

async function load() {
  const { supabase } = await requireAdmin();
  const todayStart = Math.floor((Date.now() + PKT) / DAY) * DAY - PKT;
  const since = new Date(todayStart - 29 * DAY).toISOString();

  const sales = async () => {
    const rows: Sale[] = [];
    for (let from = 0; ; from += PAGE) {
      const { data, error } = await supabase.from("orders").select("total, status, created_at")
        .gte("created_at", since).order("created_at").order("id").range(from, from + PAGE - 1);
      if (error) throw new Error(error.message);
      rows.push(...(data as Sale[]));
      if (data.length < PAGE) return rows;
    }
  };

  const [rows, waiting, low, reviews] = await Promise.all([
    sales(),
    supabase.from("orders").select("id, order_no, customer_name, city, total, created_at", { count: "exact" })
      .eq("status", "new").order("created_at").limit(8),
    supabase.from("variants").select("id, name, stock, products!inner(name, status)", { count: "exact" })
      .eq("is_active", true).neq("products.status", "archived").lte("stock", 3).order("stock").order("id").limit(10),
    supabase.from("reviews").select("id", { count: "exact", head: true }).eq("is_approved", false),
  ]);
  const failed = waiting.error ?? low.error ?? reviews.error;
  if (failed) throw new Error(failed.message);

  const summary = (list: Sale[]) => {
    const kept = list.filter(o => o.status !== "cancelled" && o.status !== "returned");
    return { orders: list.length, revenue: kept.reduce((sum, o) => sum + o.total, 0) };
  };
  return {
    today: summary(rows.filter(o => Date.parse(o.created_at) >= todayStart)),
    month: summary(rows),
    waiting: (waiting.data ?? []) as Waiting[], waitingCount: waiting.count ?? 0,
    low: (low.data ?? []) as unknown as Low[], lowCount: low.count ?? 0,
    reviewCount: reviews.count ?? 0,
  };
}

const date = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Karachi", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true });

async function Overview() {
  let d: Awaited<ReturnType<typeof load>>;
  try {
    d = await load();
  } catch (e) {
    // Let redirects from requireAdmin() through.
    if (e && typeof e === "object" && "digest" in e) throw e;
    console.error(e);
    return (
      <div role="alert" className="card space-y-3">
        <p>The dashboard could not load. Check your connection and try again.</p>
        <a href="/admin" className="btn-dark">Reload</a>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="card grid gap-4 sm:grid-cols-2">
        {([["Today", d.today], ["Last 30 days", d.month]] as const).map(([label, s]) => (
          <section key={label}>
            <h2 className="text-lg">{label}</h2>
            <p className="mt-1 text-3xl font-semibold tabular-nums">{pkr(s.revenue)}</p>
            <p className="text-sm text-ink/70">{s.orders} {s.orders === 1 ? "order" : "orders"} placed</p>
          </section>
        ))}
        <p className="text-xs text-ink/70 sm:col-span-2">Revenue is the order total including delivery, without cancelled or returned orders.</p>
      </div>

      <ul className="grid gap-4 sm:grid-cols-3">
        {([
          ["/admin/orders", d.waitingCount, "Orders to confirm"],
          ["/admin/inventory", d.lowCount, "Low stock (3 or fewer)"],
          ["/admin/reviews", d.reviewCount, "Reviews to approve"],
        ] as const).map(([href, n, label]) => (
          <li key={href}>
            <Link href={href} className="card block h-full hover:border-emerald">
              <span className="block text-3xl font-semibold tabular-nums">{n}</span>
              <span className="text-sm">{label}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <section className="card">
          <h2 className="text-lg">Waiting longest for confirmation</h2>
          {d.waiting.length === 0 ? <p className="mt-2 text-sm">No orders are waiting.</p> : (
            <ul className="mt-2 divide-y divide-ink/10 text-sm">
              {d.waiting.map(o => (
                <li key={o.id} className="flex justify-between gap-3 py-2">
                  <span className="min-w-0 break-words">
                    <strong>#{o.order_no}</strong> {o.customer_name}, {o.city}
                    <span className="block text-ink/70">{date.format(new Date(o.created_at))}</span>
                  </span>
                  <span className="shrink-0 tabular-nums">{pkr(o.total)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="card">
          <h2 className="text-lg">Restock soon</h2>
          {d.low.length === 0 ? <p className="mt-2 text-sm">Every active item has more than 3 in stock.</p> : (
            <ul className="mt-2 divide-y divide-ink/10 text-sm">
              {d.low.map(v => (
                <li key={v.id} className="flex justify-between gap-3 py-2">
                  <span className="min-w-0 break-words">{v.products.name}{v.name !== "Standard" && `, ${v.name}`}</span>
                  <span className={`shrink-0 ${v.stock === 0 ? "font-medium text-ruby" : ""}`}>{v.stock === 0 ? "Sold out" : `${v.stock} left`}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <>
      <h1 className="mb-4 text-3xl">Dashboard</h1>
      <Suspense fallback={<p role="status" className="card text-sm">Loading…</p>}>
        <Overview />
      </Suspense>
    </>
  );
}
