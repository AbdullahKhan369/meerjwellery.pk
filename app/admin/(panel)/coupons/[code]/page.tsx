import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";
import CouponForm from "@/components/admin/orders/CouponForm";
import type { Coupon } from "@/components/admin/orders/coupon";
import { saveCoupon } from "../actions";

export const metadata = { title: "Edit coupon" };

export default async function EditCouponPage({ params }: { params: Promise<{ code: string }> }) {
  const { supabase } = await requireAdmin();
  const raw = (await params).code;
  if (!/^[A-Za-z0-9_-]+$/.test(raw)) notFound();
  const { data, error } = await supabase.from("coupons").select("*").eq("code", raw.toUpperCase()).maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) notFound();
  const coupon = data as Coupon;
  return (
    <div className="max-w-2xl space-y-5">
      <Link href="/admin/coupons" className="inline-flex min-h-11 items-center text-sm underline underline-offset-4">Back to coupons</Link>
      <h1 className="break-all text-3xl">{coupon.code}</h1>
      <p className="text-sm">Used {coupon.used_count} {coupon.used_count === 1 ? "time" : "times"}.</p>
      <CouponForm coupon={coupon} action={saveCoupon.bind(null, coupon.code)} />
    </div>
  );
}
