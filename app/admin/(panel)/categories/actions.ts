"use server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin/auth";
import { type ActionResult, done, fail, isUuid, isWhole, readable, slugify } from "@/components/admin/catalog/util";

export type CategoryInput = { id?: string; name: string; slug: string; parent_id: string | null; image_url: string | null; sort_order: number; is_active: boolean; show_on_home?: boolean };

export async function saveCategory(c: CategoryInput): Promise<ActionResult> {
  const { supabase: db } = await requireAdmin();
  const name = c?.name?.trim() ?? "";
  const slug = slugify(c?.slug || name);
  if (name.length < 2 || name.length > 80) return fail("Name must be 2 to 80 characters.");
  if (!slug) return fail("Enter a slug using English letters or numbers.");
  if (!isWhole(c.sort_order, 0, 100_000)) return fail("Order must be a whole number, 0 or more.");
  if ((c.id && !isUuid(c.id)) || (c.parent_id && !isUuid(c.parent_id))) return fail("Invalid category. Reload the page.");

  // the tree is two levels deep
  if (c.parent_id) {
    if (c.parent_id === c.id) return fail("A category cannot be its own parent.");
    const parent = await db.from("categories").select("parent_id").eq("id", c.parent_id).maybeSingle();
    if (parent.error) return fail(readable(parent.error));
    if (!parent.data) return fail("That parent category no longer exists.");
    if (parent.data.parent_id) return fail("Choose a top-level category as the parent.");
    if (c.id) {
      const kids = await db.from("categories").select("id", { count: "exact", head: true }).eq("parent_id", c.id);
      if (kids.error) return fail(readable(kids.error));
      if (kids.count) return fail("This category has subcategories, so it must stay top-level. Move them first.");
    }
  }

  const row = { name, slug, parent_id: c.parent_id || null, image_url: c.image_url, sort_order: c.sort_order, is_active: !!c.is_active, show_on_home: !!c.show_on_home };
  const { error } = c.id ? await db.from("categories").update(row).eq("id", c.id) : await db.from("categories").insert(row);
  if (error) return fail(readable(error));
  revalidatePath("/", "layout");
  return done(`"${name}" saved.`);
}

export async function deleteCategory(id: string): Promise<ActionResult> {
  const { supabase: db } = await requireAdmin();
  if (!isUuid(id)) return fail("Invalid category.");
  const kids = await db.from("categories").select("id", { count: "exact", head: true }).eq("parent_id", id);
  if (kids.error) return fail(readable(kids.error));
  if (kids.count) return fail(`This category has ${kids.count} subcategory(ies). Deleting it would leave them without a parent, so move or delete them first. You can also untick Visible.`);
  const { error } = await db.from("categories").delete().eq("id", id);
  if (error) return fail(readable(error));
  revalidatePath("/", "layout");
  return done("Category deleted.");
}
