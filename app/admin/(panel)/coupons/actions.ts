"use server";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";
import { dayStart, nextDayStart, validDay } from "@/components/admin/orders/format";
import type { Result } from "@/components/admin/orders/result";

const GONE = { error: "This coupon no longer exists. Refresh the page." };

/** code = null creates a coupon; otherwise updates it. The code and used count are never edited. */
export async function saveCoupon(code: string | null, _prev: Result, form: FormData): Promise<Result> {
  const { supabase } = await requireAdmin();
  const field = (k: string) => String(form.get(k) ?? "").trim();
  const int = (s: string) => (/^\d{1,9}$/.test(s) ? Number(s) : NaN);

  const type = field("type");
  if (type !== "percent" && type !== "fixed") return { error: "Choose a discount type." };
  const value = int(field("value"));
  if (!(value > 0)) return { error: "Discount must be a whole number above 0." };
  if (type === "percent" && value > 90) return { error: "A percentage discount can be 90 at most." };
  const min_subtotal = field("min_subtotal") ? int(field("min_subtotal")) : 0;
  if (Number.isNaN(min_subtotal)) return { error: "Minimum order must be a whole number." };
  const max_uses = field("max_uses") ? int(field("max_uses")) : null;
  if (max_uses !== null && !(max_uses > 0)) return { error: "Usage limit must be a whole number above 0, or empty." };
  const start = field("starts"), end = field("ends");
  if ((start && !validDay(start)) || (end && !validDay(end))) return { error: "Enter a valid date." };
  if (start && end && end < start) return { error: "The end date is before the start date." };

  const row = {
    type, value, min_subtotal, max_uses,
    starts_at: start ? dayStart(start) : null,
    ends_at: end ? nextDayStart(end) : null, // the end date is included
    is_active: form.get("is_active") === "on",
  };

  if (code === null) {
    const newCode = field("code").toUpperCase();
    if (!/^[A-Z0-9_-]{3,30}$/.test(newCode)) return { error: "Code must be 3 to 30 letters, numbers, - or _ (no spaces)." };
    const { error } = await supabase.from("coupons").insert({ code: newCode, ...row });
    if (error) return { error: error.code === "23505" ? `${newCode} already exists.` : error.message };
    redirect("/admin/coupons");
  }
  const { data, error } = await supabase.from("coupons").update(row).eq("code", code).select("code");
  if (error) return { error: error.message };
  if (!data?.length) return GONE;
  refresh();
  return { ok: "Coupon saved." };
}

export async function setCouponActive(code: string, active: boolean): Promise<Result> {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("coupons").update({ is_active: Boolean(active) }).eq("code", String(code)).select("code");
  if (error) return { error: error.message };
  if (!data?.length) return GONE;
  refresh();
  return { ok: "Saved." };
}

export async function deleteCoupon(code: string): Promise<Result> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("coupons").delete().eq("code", String(code));
  if (error) return { error: error.message };
  refresh();
  return { ok: "Deleted." };
}
