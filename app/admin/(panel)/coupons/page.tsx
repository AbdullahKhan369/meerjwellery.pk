import Pending from "@/components/admin/orders/Pending";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { pkr } from "@/lib/money";
import ActionButton from "@/components/admin/orders/ActionButton";
import Empty from "@/components/admin/orders/Empty";
import { couponState, type Coupon } from "@/components/admin/orders/coupon";
import { fetchAll } from "@/components/admin/orders/fetchAll";
import { fmtDate } from "@/components/admin/orders/format";
import { deleteCoupon, setCouponActive } from "./actions";

export const metadata = { title: "Coupons" };

export default async function CouponsPage() {
  const { supabase } = await requireAdmin();
  const coupons = await fetchAll<Coupon>((from, to) => supabase.from("coupons").select("*", { count: "exact" }).order("code").range(from, to));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl">Coupons</h1>
        <Link className="btn-dark" href="/admin/coupons/new">New coupon<Pending /></Link>
      </div>
      {coupons.length === 0 ? <Empty title="No coupons yet.">Create a code to offer a discount at checkout.</Empty> : (
        <ul className="grid gap-3 lg:grid-cols-2">
          {coupons.map(c => {
            const state = couponState(c);
            return (
              <li key={c.code} className="card">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="min-w-0 break-all text-xl">{c.code}</h2>
                  <span className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${state === "Live" ? "bg-emerald text-ivory" : "bg-ink/10"}`}>{state}</span>
                </div>
                <p className="mt-1">{c.type === "percent" ? `${c.value}% off` : `${pkr(c.value)} off`}{c.min_subtotal > 0 && ` on orders from ${pkr(c.min_subtotal)}`}</p>
                <p className="text-sm text-ink/70">
                  Used {c.used_count}{c.max_uses !== null ? ` of ${c.max_uses}` : " times, no limit"}.
                  {c.starts_at && ` From ${fmtDate(c.starts_at)}.`}
                  {c.ends_at && ` Until ${fmtDate(new Date(Date.parse(c.ends_at) - 1).toISOString())}.`}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Link className="btn-line" href={`/admin/coupons/${encodeURIComponent(c.code)}`} aria-label={`Edit ${c.code}`}>Edit<Pending /></Link>
                  <ActionButton label={c.is_active ? "Turn off" : "Turn on"} context={c.code} action={setCouponActive.bind(null, c.code, !c.is_active)} />
                  <ActionButton label="Delete" context={c.code} className="btn text-ruby" action={deleteCoupon.bind(null, c.code)}
                    confirm={{ title: `Delete ${c.code}?`, body: "Past orders keep their discount amount but will no longer show this code. To stop it being used and keep that record, turn it off.", yes: "Delete coupon" }} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
