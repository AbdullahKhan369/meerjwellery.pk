# NOTES A2: products, categories, inventory

## What works (compiles; not yet run against a database)
- Products list: search by name or SKU, status and category filter (a parent includes its children), thumbnail, total active stock, 20 per page, bulk activate/archive.
- Editor: all fields, auto slug (editable; duplicates get -2, -3), variants (add, edit, deactivate; at least one active), multi-image upload, reorder, alt text, per-variant image, preview link, sale price validation, delete with confirmation.
- Delete is blocked while the product is in an open order, so cancelling can still restock.
- Sale tool: selected products (from the list) or a category with its subcategories (/admin/products/sale). Archived products are skipped in category sales.
- Categories: two levels, image, order, visible toggle. Parents with children cannot be deleted, with the reason shown.
- Inventory: all variants, search, low/out filter, 50 per page, quick stock edit.
- Stock is written only if the database still holds the value you saw, so new orders are not overwritten.
- Every page and server action calls requireAdmin().

## Limits
- Saving a product is several writes, not one transaction (the schema is frozen). A failed new product is removed; a failed edit asks you to reload.
- Images uploaded but never saved stay in storage. Removed category images are not deleted from storage.
- Search matches at most 100 products by SKU (list) or name (inventory).
- Renaming two variants to swap their names fails; use a temporary name first.

## For other slots
- A1: link /admin/products, /admin/categories, /admin/inventory in the admin nav.
- W2/W3: hiding a parent category does not hide its children or products; filter for that if wanted.
- W3: the preview link opens /product/[slug].

## Packages
None added.

## How tested
`npm run typecheck` and `npm run build` pass, with Google Fonts stubbed during the run and app/layout.tsx restored. No live Supabase, so no click-through test: after merging, create a category and a product with two variants and images, edit it, run a sale, and change stock.

## Design references
Read frontend-design; skimmed taste-skill, impeccable and Emil Kowalski's skills. Kept the admin plain and task-first. No scripts from them were run.
