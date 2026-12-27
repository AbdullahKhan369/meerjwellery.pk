"use server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin/auth";
import { type ActionResult, done, fail, isUuid, isWhole, readable } from "@/components/admin/catalog/util";

export async function updateStock(id: string, from: number, to: number): Promise<ActionResult> {
  const { supabase: db } = await requireAdmin();
  if (!isUuid(id) || !isWhole(from)) return fail("Invalid variant. Reload the page.");
  if (!isWhole(to, 0, 1_000_000)) return fail("Stock must be a whole number, 0 or more.");
  // matching the old value stops this overwriting stock taken by a new order
  const { data, error } = await db.from("variants").update({ stock: to }).eq("id", id).eq("stock", from).select("id");
  if (error) return fail(readable(error));
  revalidatePath("/", "layout");
  return data.length ? done("Saved") : fail("Stock changed in the meantime. The latest number is now shown.");
}
