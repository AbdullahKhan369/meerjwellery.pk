"use server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin/auth";
import { type ActionResult, chunk, done, fail, isUuid, isWhole, readable, slugify } from "@/components/admin/catalog/util";

type Db = Awaited<ReturnType<typeof requireAdmin>>["supabase"];

export type ProductInput = {
  id?: string; name: string; slug: string; description: string; category_id: string | null;
  price: number; sale_price: number | null; status: "draft" | "active" | "archived"; is_featured: boolean;
  variants: { key: string; id?: string; name: string; sku: string; stock: number; originalStock: number; is_active: boolean }[];
  images: { id?: string; url: string; alt: string; variantKey: string | null }[];
};

const refresh = () => revalidatePath("/", "layout");
const storagePath = (url: string) => url.split("/storage/v1/object/public/media/")[1];

async function removeFiles(db: Db, urls: string[]) {
  const paths = urls.map(storagePath).filter((p): p is string => !!p);
  if (!paths.length) return;
  // keep files that another image row still points to
  const { data } = await db.from("product_images").select("url").in("url", urls);
  const used = new Set((data ?? []).map(r => storagePath(r.url)));
  const free = paths.filter(p => !used.has(p));
  if (free.length) await db.storage.from("media").remove(free);
}

async function freeSlug(db: Db, base: string, id?: string) {
  const { data, error } = await db.from("products").select("id, slug").like("slug", `${base}%`);
  if (error) throw new Error(error.message);
  const taken = new Set((data ?? []).filter(r => r.id !== id).map(r => r.slug));
  let slug = base;
  for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;
  return slug;
}

function check(p: ProductInput): string | null {
  if (!p || typeof p.name !== "string" || p.name.trim().length < 2) return "Enter a product name (at least 2 characters).";
  if (p.name.length > 150) return "Product name is too long (150 characters maximum).";
  if (!slugify(p.slug || p.name)) return "Enter a slug using English letters or numbers.";
  if (!isWhole(p.price, 1)) return "Price must be a whole number of rupees above 0.";
  if (p.sale_price !== null && (!isWhole(p.sale_price, 1) || p.sale_price >= p.price)) return "Sale price must be above 0 and lower than the regular price.";
  if (!["draft", "active", "archived"].includes(p.status)) return "Choose a status.";
  if (p.category_id !== null && !isUuid(p.category_id)) return "Choose a valid category.";
  if (!p.variants?.length) return "Add at least one variant.";
  if (!p.variants.some(v => v.is_active)) return "Keep at least one variant active.";
  const names = new Set<string>(), skus = new Set<string>();
  for (const v of p.variants) {
    const name = v.name.trim(), sku = v.sku.trim();
    if (!name) return "Every variant needs a name.";
    if (names.has(name.toLowerCase())) return `Two variants are named "${name}".`;
    names.add(name.toLowerCase());
    if (sku && skus.has(sku)) return `SKU "${sku}" is used twice.`;
    if (sku) skus.add(sku);
    if (!isWhole(v.stock, 0, 1_000_000)) return `Stock for "${name}" must be a whole number, 0 or more.`;
    if (v.id && !isUuid(v.id)) return "A variant is invalid. Reload the page.";
  }
  return null;
}

export async function saveProduct(input: ProductInput): Promise<ActionResult> {
  const { supabase: db } = await requireAdmin();
  const problem = check(input);
  if (problem) return fail(problem);
  if (input.id && !isUuid(input.id)) return fail("Invalid product.");

  const skus = input.variants.map(v => v.sku.trim()).filter(Boolean);
  if (skus.length) {
    const { data, error } = await db.from("variants").select("sku, product_id").in("sku", skus);
    if (error) return fail(readable(error));
    const clash = data.find(r => r.product_id !== input.id);
    if (clash) return fail(`SKU "${clash.sku}" already belongs to another product.`);
  }

  const mediaPrefix = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/media/`;
  if (input.images.some(i => !i.id && !i.url.startsWith(mediaPrefix))) return fail("An image did not come from your media library. Upload it again.");

  const wanted = slugify(input.slug || input.name);
  let slug: string;
  try { slug = await freeSlug(db, wanted, input.id); }
  catch (e) { return fail(`Could not check the slug: ${(e as Error).message}`); }

  const row = {
    name: input.name.trim(), slug, description: input.description.trim(), category_id: input.category_id,
    price: input.price, sale_price: input.sale_price, status: input.status, is_featured: input.is_featured,
  };

  const isNew = !input.id;
  let id = input.id ?? "";
  if (isNew) {
    // stays a draft until variants and images are in, so shoppers never see half a product
    const { data, error } = await db.from("products").insert({ ...row, status: "draft" }).select("id").single();
    if (error) return fail(readable(error));
    id = data.id;
  }

  const stop = async (message: string) => {
    if (isNew) { await db.from("products").delete().eq("id", id); return fail(message); }
    refresh();
    return fail(`${message} Some changes may already be saved. Reload before editing again.`, true);
  };

  const keys = new Map<string, string>();
  const stockClashes: string[] = [];
  for (const [index, v] of input.variants.entries()) {
    const base = { name: v.name.trim(), sku: v.sku.trim() || null, is_active: v.is_active, sort_order: index };
    if (v.id) {
      const { error } = await db.from("variants").update(base).eq("id", v.id).eq("product_id", id);
      if (error) return stop(readable(error));
      keys.set(v.key, v.id);
      if (v.stock !== v.originalStock) {
        // only write stock if no order changed it since the page was opened
        const r = await db.from("variants").update({ stock: v.stock }).eq("id", v.id).eq("stock", v.originalStock).select("id");
        if (r.error) return stop(readable(r.error));
        if (!r.data.length) stockClashes.push(base.name);
      }
    } else {
      const { data, error } = await db.from("variants").insert({ ...base, stock: v.stock, product_id: id }).select("id").single();
      if (error) return stop(readable(error));
      keys.set(v.key, data.id);
    }
  }

  const old = await db.from("product_images").select("id, url").eq("product_id", id);
  if (old.error) return stop(readable(old.error));
  for (const [index, img] of input.images.entries()) {
    const values = { alt: img.alt.trim().slice(0, 200), sort_order: index, variant_id: (img.variantKey && keys.get(img.variantKey)) || null };
    const { error } = img.id
      ? await db.from("product_images").update(values).eq("id", img.id).eq("product_id", id)
      : await db.from("product_images").insert({ ...values, url: img.url, product_id: id });
    if (error) return stop(readable(error));
  }
  const kept = new Set(input.images.map(i => i.id));
  const removed = old.data.filter(r => !kept.has(r.id));
  if (removed.length) {
    const { error } = await db.from("product_images").delete().in("id", removed.map(r => r.id));
    if (error) return stop(readable(error));
    await removeFiles(db, removed.map(r => r.url));
  }

  // written last: status goes live only after variants exist, and updated_at reloads the editor
  const main = await db.from("products").update(row).eq("id", id).select("id");
  if (main.error) return stop(readable(main.error));
  if (!main.data.length) return stop("This product no longer exists.");

  refresh();
  const notes = [isNew ? "Product created." : "Product saved."];
  if (slug !== wanted) notes.push(`"${wanted}" was taken, so the slug is "${slug}".`);
  if (stockClashes.length) notes.push(`Stock not changed for ${stockClashes.join(", ")}: it changed while you were editing. Check the new number.`);
  return done(notes.join(" "), id);
}

export async function setStatus(ids: string[], status: "active" | "archived"): Promise<ActionResult> {
  const { supabase: db } = await requireAdmin();
  if (!Array.isArray(ids) || !ids.length || ids.length > 200 || !ids.every(isUuid)) return fail("Select between 1 and 200 products.");
  if (status !== "active" && status !== "archived") return fail("Invalid status.");
  let targets = ids;
  if (status === "active") {
    const { data, error } = await db.from("variants").select("product_id").in("product_id", ids).eq("is_active", true);
    if (error) return fail(readable(error));
    const ready = new Set(data.map(v => v.product_id));
    targets = ids.filter(id => ready.has(id));
  }
  if (targets.length) {
    const { error } = await db.from("products").update({ status }).in("id", targets);
    if (error) return fail(readable(error));
  }
  refresh();
  const skipped = ids.length - targets.length;
  return done(`${targets.length} product(s) ${status === "active" ? "activated" : "archived"}.${skipped ? ` ${skipped} skipped: no active variant.` : ""}`);
}

export async function deleteProduct(id: string): Promise<ActionResult> {
  const { supabase: db } = await requireAdmin();
  if (!isUuid(id)) return fail("Invalid product.");
  const open = await db.from("order_items").select("id, orders!inner(status)", { count: "exact", head: true })
    .eq("product_id", id).in("orders.status", ["new", "confirmed", "packed", "shipped"]);
  if (open.error) return fail(readable(open.error));
  if (open.count) return fail("This product is in an order that is still open. Deleting it would stop that stock being returned if the order is cancelled. Archive it instead.");
  const images = await db.from("product_images").select("url").eq("product_id", id);
  if (images.error) return fail(readable(images.error));
  const { error } = await db.from("products").delete().eq("id", id);
  if (error) return fail(readable(error));
  await removeFiles(db, images.data.map(i => i.url));
  refresh();
  return done("Product deleted.");
}

export type SaleTarget = { ids: string[] } | { categoryId: string };

/** percent = null clears the sale. */
export async function applySale(target: SaleTarget, percent: number | null): Promise<ActionResult> {
  const { supabase: db } = await requireAdmin();
  if (percent !== null && !isWhole(percent, 1, 90)) return fail("Enter a discount from 1 to 90 percent.");

  const products: { id: string; price: number; sale_price: number | null }[] = [];
  if ("ids" in target) {
    if (!target.ids.length || target.ids.length > 200 || !target.ids.every(isUuid)) return fail("Select between 1 and 200 products.");
    const { data, error } = await db.from("products").select("id, price, sale_price").in("id", target.ids);
    if (error) return fail(readable(error));
    products.push(...data);
  } else {
    if (!isUuid(target.categoryId)) return fail("Choose a category.");
    const subs = await db.from("categories").select("id").eq("parent_id", target.categoryId);
    if (subs.error) return fail(readable(subs.error));
    const catIds = [target.categoryId, ...subs.data.map(c => c.id)];
    for (let from = 0; ; from += 1000) {
      const { data, error } = await db.from("products").select("id, price, sale_price")
        .in("category_id", catIds).neq("status", "archived").order("id").range(from, from + 999);
      if (error) return fail(readable(error));
      products.push(...data);
      if (data.length < 1000) break;
    }
  }
  if (!products.length) return fail("No products to update.");

  // one update per distinct price; the price filter skips rows edited in the meantime
  const byPrice = new Map<number, string[]>();
  for (const p of products) {
    if (percent === null && p.sale_price === null) continue;
    byPrice.set(p.price, [...(byPrice.get(p.price) ?? []), p.id]);
  }
  let changed = 0;
  for (const [price, ids] of byPrice) {
    const sale = percent === null ? null : Math.round((price * (100 - percent)) / 100);
    if (sale !== null && (sale <= 0 || sale >= price)) continue;
    for (const part of chunk(ids)) {
      const { data, error } = await db.from("products").update({ sale_price: sale }).in("id", part).eq("price", price).select("id");
      if (error) { refresh(); return fail(`${readable(error)} ${changed} product(s) were updated before this.`); }
      changed += data.length;
    }
  }
  refresh();
  const skipped = products.length - changed;
  return done(`${percent === null ? "Sale cleared on" : `${percent}% off applied to`} ${changed} product(s).${skipped ? ` ${skipped} needed no change or could not be discounted.` : ""}`);
}
