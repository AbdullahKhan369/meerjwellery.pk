"use server";
import { refresh } from "next/cache";
import { requireAdmin } from "@/lib/admin/auth";
import { isUuid } from "@/components/admin/orders/format";
import type { Result } from "@/components/admin/orders/result";

const GONE = { error: "This review no longer exists. Refresh the page." };

export async function setApproved(id: string, approved: boolean): Promise<Result> {
  const { supabase } = await requireAdmin();
  if (!isUuid(id)) return GONE;
  const { data, error } = await supabase.from("reviews").update({ is_approved: Boolean(approved) }).eq("id", id).select("id");
  if (error) return { error: error.message };
  if (!data?.length) return GONE;
  refresh();
  return { ok: "Saved." };
}

export async function deleteReview(id: string): Promise<Result> {
  const { supabase } = await requireAdmin();
  if (!isUuid(id)) return GONE;
  const { error } = await supabase.from("reviews").delete().eq("id", id);
  if (error) return { error: error.message };
  refresh();
  return { ok: "Deleted." };
}
