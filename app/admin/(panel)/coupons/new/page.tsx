import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import CouponForm from "@/components/admin/orders/CouponForm";
import { saveCoupon } from "../actions";

export const metadata = { title: "New coupon" };

export default async function NewCouponPage() {
  await requireAdmin();
  return (
    <div className="max-w-2xl space-y-5">
      <Link href="/admin/coupons" className="inline-flex min-h-11 items-center text-sm underline underline-offset-4">Back to coupons</Link>
      <h1 className="text-3xl">New coupon</h1>
      <CouponForm action={saveCoupon.bind(null, null)} />
    </div>
  );
}
