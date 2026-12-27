import { createClient } from "@/lib/supabase/server";
import type { OrderStatus, Settings } from "@/lib/types";

/** Shape returned by the get_order and track_order database functions. */
export type OrderView = {
  order_no: number; status: OrderStatus; created_at: string;
  subtotal: number; discount: number; delivery_fee: number; total: number;
  items: { name: string; variant: string; qty: number; unit_price: number }[] | null;
};

export async function getSettings(): Promise<Settings> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("settings")
    .select("store_name, whatsapp, delivery_fee, free_delivery_over, announcement, instagram, facebook")
    .eq("id", 1)
    .single();
  if (error) throw new Error(`Could not load store settings: ${error.message}`);
  return data as Settings;
}
