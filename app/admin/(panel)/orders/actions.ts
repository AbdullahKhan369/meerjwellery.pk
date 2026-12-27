"use server";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";
import { isUuid, normalizePhone } from "@/components/admin/orders/format";
import type { Result } from "@/components/admin/orders/result";
import { NEXT, STATUS_LABEL, isStatus } from "@/components/admin/orders/status";

const BAD = { error: "This order could not be found. Refresh the page." };

export async function setStatus(id: string, from: string, to: string): Promise<Result> {
  const { supabase } = await requireAdmin();
  if (!isUuid(id) || !isStatus(from) || !isStatus(to)) return BAD;
  if (!NEXT[from].includes(to)) return { error: `A ${STATUS_LABEL[from].toLowerCase()} order cannot be moved to ${STATUS_LABEL[to].toLowerCase()}.` };
  // Matching on the old status means a stale tab cannot overwrite a newer change.
  const { data, error } = await supabase.from("orders").update({ status: to }).eq("id", id).eq("status", from).select("id");
  if (error) return { error: error.message };
  refresh();
  if (!data?.length) return { error: "The status was already changed somewhere else. Refresh the page." };
  return { ok: "Status updated." };
}

export async function saveCustomer(id: string, _prev: Result, form: FormData): Promise<Result> {
  const { supabase } = await requireAdmin();
  if (!isUuid(id)) return BAD;
  const field = (k: string) => String(form.get(k) ?? "").trim();
  const row = { customer_name: field("name"), phone: normalizePhone(field("phone")), city: field("city"), address: field("address") };
  if (row.customer_name.length < 2 || row.customer_name.length > 80) return { error: "Name must be 2 to 80 characters." };
  if (!/^03\d{9}$/.test(row.phone)) return { error: "Enter a valid mobile number (03XXXXXXXXX)." };
  if (row.city.length < 2 || row.city.length > 60) return { error: "City must be 2 to 60 characters." };
  if (row.address.length < 8 || row.address.length > 300) return { error: "Address must be 8 to 300 characters." };
  const { data, error } = await supabase.from("orders").update(row).eq("id", id).select("id");
  if (error) return { error: error.message };
  if (!data?.length) return BAD;
  refresh();
  return { ok: "Customer details saved." };
}

export async function saveNote(id: string, _prev: Result, form: FormData): Promise<Result> {
  const { supabase } = await requireAdmin();
  if (!isUuid(id)) return BAD;
  const note = String(form.get("admin_note") ?? "").trim();
  if (note.length > 1000) return { error: "Keep the note under 1000 characters." };
  const { data, error } = await supabase.from("orders").update({ admin_note: note || null }).eq("id", id).select("id");
  if (error) return { error: error.message };
  if (!data?.length) return BAD;
  refresh();
  return { ok: "Note saved." };
}

export async function deleteOrder(id: string): Promise<Result> {
  const { supabase } = await requireAdmin();
  if (!isUuid(id)) return BAD;
  const { error } = await supabase.rpc("delete_order", { p_id: id });
  if (error) return { error: error.message };
  redirect("/admin/orders");
}
