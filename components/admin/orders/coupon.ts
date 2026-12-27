export type Coupon = {
  code: string; type: "percent" | "fixed"; value: number; min_subtotal: number; max_uses: number | null;
  used_count: number; starts_at: string | null; ends_at: string | null; is_active: boolean;
};
/** Mirrors the conditions in coupon_discount(), except the cart minimum. */
export function couponState(c: Coupon, now = Date.now()): "Live" | "Off" | "Scheduled" | "Expired" | "Used up" {
  if (!c.is_active) return "Off";
  if (c.ends_at && Date.parse(c.ends_at) <= now) return "Expired";
  if (c.max_uses !== null && c.used_count >= c.max_uses) return "Used up";
  if (c.starts_at && Date.parse(c.starts_at) > now) return "Scheduled";
  return "Live";
}
