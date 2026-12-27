"use server";
import type { FormState } from "@/components/admin/shell/ActionForm";
import { requireAdmin } from "@/lib/admin/auth";

type Db = Awaited<ReturnType<typeof requireAdmin>>["supabase"];
const MARKER = "/storage/v1/object/public/media/";

/** Deletes banner files that no banner uses any more. A failure only leaves an unused file behind. */
async function removeUnused(supabase: Db, urls: (string | null)[]) {
  const { data, error } = await supabase.from("banners").select("image_url, mobile_image_url");
  if (error) return;
  const used = new Set(data.flatMap(b => [b.image_url, b.mobile_image_url]));
  const paths = urls.flatMap(url => {
    const path = url && !used.has(url) ? url.split(MARKER)[1] : undefined;
    return path?.startsWith("banners/") ? [path] : [];
  });
  if (paths.length) await supabase.storage.from("media").remove(paths);
}

export async function saveBanner(data: FormData): Promise<FormState> {
  const { supabase } = await requireAdmin();
  const text = (k: string) => String(data.get(k) ?? "").trim();
  const id = text("id");
  const title = text("title");
  const image_url = text("image_url");
  const mobile_image_url = text("mobile_image_url") || null;
  const link = text("link") || null;

  if (!title || title.length > 80) return { error: "Title must be 1 to 80 characters." };
  if (!image_url.startsWith("https://") || (mobile_image_url && !mobile_image_url.startsWith("https://"))) {
    return { error: "Choose a banner image." };
  }
  if (link && !/^(\/(?![/\\])|https:\/\/)/.test(link)) return { error: "Link must start with / or https://" };

  const row = { title, subtitle: text("subtitle") || null, image_url, mobile_image_url, link, is_active: data.get("is_active") === "on" };

  if (id) {
    const { data: old, error: readError } = await supabase.from("banners").select("image_url, mobile_image_url").eq("id", id).single();
    if (readError) return { error: "This banner no longer exists. Reload the page." };
    const { error } = await supabase.from("banners").update(row).eq("id", id).select("id").single();
    if (error) return { error: `Banner was not saved: ${error.message}` };
    await removeUnused(supabase, [old.image_url, old.mobile_image_url]);
  } else {
    const { data: last } = await supabase.from("banners").select("sort_order").order("sort_order", { ascending: false }).limit(1).maybeSingle();
    const { error } = await supabase.from("banners").insert({ ...row, sort_order: (last?.sort_order ?? -1) + 1 });
    if (error) return { error: `Banner was not added: ${error.message}` };
  }
  return { ok: id ? "Banner saved." : "Banner added." };
}

export async function setBannerActive(id: string, is_active: boolean): Promise<FormState> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("banners").update({ is_active }).eq("id", id).select("id").single();
  if (error) return { error: "Could not change the banner. Reload and try again." };
  return {};
}

export async function moveBanner(id: string, step: -1 | 1): Promise<FormState> {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("banners").select("id, sort_order").order("sort_order").order("id");
  if (error) return { error: "Could not reorder. Try again." };
  const from = data.findIndex(b => b.id === id);
  const to = from + step;
  if (from < 0 || to < 0 || to >= data.length) return {};
  [data[from], data[to]] = [data[to], data[from]];
  // Renumber so duplicate sort values cannot block a move.
  const results = await Promise.all(data.flatMap((b, i) =>
    b.sort_order === i ? [] : [supabase.from("banners").update({ sort_order: i }).eq("id", b.id)]));
  return results.some(r => r.error) ? { error: "The new order was only partly saved. Try again." } : {};
}

export async function deleteBanner(id: string): Promise<FormState> {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("banners").delete().eq("id", id).select("image_url, mobile_image_url").single();
  if (error) return { error: "Could not delete the banner. Reload and try again." };
  await removeUnused(supabase, [data.image_url, data.mobile_image_url]);
  return {};
}

export async function savePage(slug: string, _: FormState, data: FormData): Promise<FormState> {
  const { supabase } = await requireAdmin();
  const title = String(data.get("title") ?? "").trim();
  const body = String(data.get("body") ?? "").replace(/\r\n/g, "\n").trim();
  if (!title || title.length > 100) return { error: "Title must be 1 to 100 characters." };
  if (body.length > 20000) return { error: "Page text is limited to 20,000 characters." };
  const { error } = await supabase.from("pages").update({ title, body }).eq("slug", slug).select("slug").single();
  if (error) return { error: `Page was not saved: ${error.message}` };
  return { ok: "Page saved." };
}
