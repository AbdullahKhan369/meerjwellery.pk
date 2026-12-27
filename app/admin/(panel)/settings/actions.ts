"use server";
import type { FormState } from "@/components/admin/shell/ActionForm";
import { requireAdmin } from "@/lib/admin/auth";
import type { Settings } from "@/lib/types";

const MAX_INT = 2_147_483_647;

export async function saveSettings(_: FormState, data: FormData): Promise<FormState> {
  const { supabase } = await requireAdmin();
  const text = (k: string) => String(data.get(k) ?? "").trim();
  const amount = (k: string) => (/^\d+$/.test(text(k)) && Number(text(k)) <= MAX_INT ? Number(text(k)) : null);

  const store_name = text("store_name");
  if (!store_name || store_name.length > 60) return { error: "Store name must be 1 to 60 characters." };

  // Accept 0300…, +92 300…, 0092… and store as 92300… for wa.me links.
  const whatsapp = text("whatsapp").replace(/[\s()+-]/g, "").replace(/^00/, "").replace(/^0/, "92");
  if (!/^\d{10,15}$/.test(whatsapp)) return { error: "Enter a valid WhatsApp number, for example 03001234567." };

  const delivery_fee = amount("delivery_fee");
  if (delivery_fee === null) return { error: "Delivery fee must be a whole number of rupees, 0 or more." };
  const free_delivery_over = text("free_delivery_over") ? amount("free_delivery_over") : null;
  if (text("free_delivery_over") && free_delivery_over === null) {
    return { error: "Free delivery amount must be a whole number of rupees, or empty." };
  }

  const announcement = text("announcement") || null;
  if (announcement && announcement.length > 160) return { error: "Keep the announcement under 160 characters." };

  const links = { instagram: text("instagram") || null, facebook: text("facebook") || null };
  for (const [key, value] of Object.entries(links)) {
    if (value && !(value.startsWith("https://") && URL.canParse(value))) {
      return { error: `The ${key} link must be a full address starting with https://` };
    }
  }

  const row: Settings = { store_name, whatsapp, delivery_fee, free_delivery_over, announcement, ...links };
  const { error } = await supabase.from("settings").update(row).eq("id", 1).select("id").single();
  if (error) return { error: `Settings were not saved: ${error.message}` };

  return { ok: "Settings saved." };
}
