import ActionForm from "./ActionForm";
import type { Coupon } from "./coupon";
import { dayInPK } from "./format";
import type { Result } from "./result";

export default function CouponForm({ coupon, action }: { coupon?: Coupon; action: (p: Result, f: FormData) => Promise<Result> }) {
  // ends_at is the first moment the coupon is dead, so step back to show the last valid day.
  const lastDay = coupon?.ends_at ? dayInPK(new Date(Date.parse(coupon.ends_at) - 1)) : "";
  return (
    <ActionForm action={action} submit={coupon ? "Save coupon" : "Create coupon"} className="card grid gap-4 sm:grid-cols-2 [&>div:last-child]:sm:col-span-2">
      {!coupon && (
        <label className="text-sm sm:col-span-2">Code
          <input className="input mt-1 uppercase" name="code" required minLength={3} maxLength={30} pattern="[A-Za-z0-9_\-]+" autoCapitalize="characters" autoComplete="off" />
        </label>
      )}
      <label className="text-sm">Discount type
        <select className="input mt-1" name="type" defaultValue={coupon?.type ?? "percent"}>
          <option value="percent">Percentage off</option>
          <option value="fixed">Fixed amount off (Rs.)</option>
        </select>
      </label>
      <label className="text-sm">Discount (% or Rs.)
        <input className="input mt-1" name="value" type="number" inputMode="numeric" min={1} step={1} required defaultValue={coupon?.value} />
      </label>
      <label className="text-sm">Minimum order (Rs.)
        <input className="input mt-1" name="min_subtotal" type="number" inputMode="numeric" min={0} step={1} defaultValue={coupon?.min_subtotal ?? 0} />
      </label>
      <label className="text-sm">Usage limit (empty means no limit)
        <input className="input mt-1" name="max_uses" type="number" inputMode="numeric" min={1} step={1} defaultValue={coupon?.max_uses ?? ""} />
      </label>
      <label className="text-sm">Starts on (optional)
        <input className="input mt-1" name="starts" type="date" defaultValue={coupon?.starts_at ? dayInPK(new Date(coupon.starts_at)) : ""} />
      </label>
      <label className="text-sm">Last valid day (optional)
        <input className="input mt-1" name="ends" type="date" defaultValue={lastDay} />
      </label>
      <label className="flex min-h-11 items-center gap-2 text-sm sm:col-span-2">
        <input type="checkbox" name="is_active" className="size-5 accent-emerald" defaultChecked={coupon?.is_active ?? true} /> Active
      </label>
    </ActionForm>
  );
}
