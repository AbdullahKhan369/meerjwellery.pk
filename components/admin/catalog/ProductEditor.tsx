"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { deleteProduct, saveProduct, type ProductInput } from "@/app/admin/(panel)/products/actions";
import { uploadImage } from "@/lib/admin/upload";
import type { Product } from "@/lib/types";
import { ConfirmButton, Notice } from "./ui";
import { type ActionResult, categoryOptions, slugify } from "./util";

type Cat = { id: string; parent_id: string | null; name: string; sort_order: number };
type V = ProductInput["variants"][number];
type Img = ProductInput["images"][number] & { key: string };
const newVariant = (name = ""): V => ({ key: crypto.randomUUID(), name, sku: "", stock: 0, originalStock: 0, is_active: true });
export const TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];

export default function ProductEditor({ product, categories, notice }: { product?: Product; categories: Cat[]; notice?: string }) {
  const router = useRouter();
  const [f, setF] = useState({
    name: product?.name ?? "", slug: product?.slug ?? "", description: product?.description ?? "", category_id: product?.category_id ?? "",
    price: product ? String(product.price) : "", sale_price: product?.sale_price ? String(product.sale_price) : "",
    status: product?.status ?? ("draft" as Product["status"]), is_featured: product?.is_featured ?? false,
  });
  const set = (patch: Partial<typeof f>) => setF(old => ({ ...old, ...patch }));
  const [slugEdited, setSlugEdited] = useState(!!product);
  const [variants, setVariants] = useState<V[]>(() => product
    ? [...(product.variants ?? [])].sort((a, b) => a.sort_order - b.sort_order)
        .map(v => ({ key: v.id, id: v.id, name: v.name, sku: v.sku ?? "", stock: v.stock, originalStock: v.stock, is_active: v.is_active }))
    : [{ ...newVariant("Standard"), key: "standard" }]);
  const [images, setImages] = useState<Img[]>(() => [...(product?.product_images ?? [])].sort((a, b) => a.sort_order - b.sort_order)
    .map(i => ({ key: i.id, id: i.id, url: i.url, alt: i.alt, variantKey: i.variant_id })));
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<ActionResult | null>(notice ? { ok: true, message: notice } : null);
  const [busy, start] = useTransition();

  const price = Number(f.price), sale = f.sale_price === "" ? null : Number(f.sale_price);
  const saleError = sale !== null && !(Number.isInteger(sale) && sale > 0 && sale < price) ? "Must be a whole number below the regular price." : "";
  const locked = busy || uploading || !!result?.partial;

  const patchVariant = (key: string, patch: Partial<V>) => setVariants(list => list.map(v => (v.key === key ? { ...v, ...patch } : v)));
  const patchImage = (key: string, patch: Partial<Img>) => setImages(list => list.map(i => (i.key === key ? { ...i, ...patch } : i)));
  const move = (from: number, to: number) => setImages(list => { const next = [...list]; next.splice(to, 0, ...next.splice(from, 1)); return next; });

  async function upload(files: File[]) {
    setUploading(true);
    const problems: string[] = [];
    for (const file of files) {
      if (!TYPES.includes(file.type) || file.size > 5 * 1024 * 1024) { problems.push(`${file.name}: use JPG, PNG, WebP or AVIF up to 5 MB.`); continue; }
      try {
        const url = await uploadImage(file, "products");
        setImages(list => [...list, { key: url, url, alt: "", variantKey: null }]);
      } catch (e) { problems.push(`${file.name}: ${(e as Error).message}`); }
    }
    setResult(problems.length ? { ok: false, message: problems.join(" ") } : null);
    setUploading(false);
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    if (saleError) return setResult({ ok: false, message: "Fix the sale price first." });
    start(async () => {
      try {
        const r = await saveProduct({
          id: product?.id, ...f, category_id: f.category_id || null, price, sale_price: sale, variants,
          images: images.map(({ key: _key, ...i }) => i),
        });
        setResult(r);
        if (r.ok) router.replace(`/admin/products/${r.id}?saved=${encodeURIComponent(r.message)}`);
      } catch { setResult({ ok: false, message: "Could not reach the server. Your changes are still here; try again." }); }
    });
  }

  const remove = () => start(async () => {
    try {
      const r = await deleteProduct(product!.id);
      if (r.ok) router.push("/admin/products"); else setResult(r);
    } catch { setResult({ ok: false, message: "Could not reach the server. Try again." }); }
  });

  return (
    <form onSubmit={submit} className="max-w-3xl space-y-4 p-4 pb-28">
      <Link className="text-sm underline" href="/admin/products">Back to products</Link>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-3xl">{product ? "Edit product" : "Add product"}</h1>
        {product && (
          <div className="text-right">
            <Link className="btn-line" href={`/product/${product.slug}`} target="_blank">Preview</Link>
            {product.status !== "active" && <p className="mt-1 text-xs">Shoppers see it only once it is active.</p>}
          </div>
        )}
      </div>

      <section className="card space-y-3">
        <label className="block text-sm">Name
          <input className="input mt-1" required maxLength={150} value={f.name}
            onChange={e => set({ name: e.target.value, ...(slugEdited ? {} : { slug: slugify(e.target.value) }) })} />
        </label>
        <label className="block text-sm">Slug (web address: /product/{f.slug || "..."})
          <input className="input mt-1" required maxLength={80} value={f.slug}
            onChange={e => { setSlugEdited(true); set({ slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, "-") }); }}
            onBlur={() => set({ slug: slugify(f.slug) })} />
        </label>
        <label className="block text-sm">Description
          <textarea className="input mt-1 py-2" rows={5} maxLength={5000} value={f.description} onChange={e => set({ description: e.target.value })} />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm">Price (Rs.)
            <input className="input mt-1" type="number" required min={1} step={1} inputMode="numeric" value={f.price} onChange={e => set({ price: e.target.value })} />
          </label>
          <label className="block text-sm">Sale price (optional)
            <input className="input mt-1" type="number" min={1} step={1} inputMode="numeric" value={f.sale_price} aria-invalid={!!saleError}
              onChange={e => set({ sale_price: e.target.value })} />
            {saleError && <span className="mt-1 block text-ruby">{saleError}</span>}
          </label>
          <label className="block text-sm">Category
            <select className="input mt-1" value={f.category_id} onChange={e => set({ category_id: e.target.value })}>
              <option value="">No category</option>
              {categoryOptions(categories).map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
          </label>
          <label className="block text-sm">Status
            <select className="input mt-1" value={f.status} onChange={e => set({ status: e.target.value as Product["status"] })}>
              <option value="draft">Draft</option><option value="active">Active</option><option value="archived">Archived</option>
            </select>
          </label>
        </div>
        <label className="flex min-h-11 items-center gap-2 text-sm">
          <input type="checkbox" className="size-5" checked={f.is_featured} onChange={e => set({ is_featured: e.target.checked })} />Featured product
        </label>
      </section>

      <section className="card space-y-3">
        <h2 className="text-xl">Variants and stock</h2>
        {variants.map((v, i) => (
          <fieldset key={v.key} className="grid grid-cols-2 gap-2 border-t border-ink/10 pt-3 sm:grid-cols-[2fr_2fr_1fr_auto] sm:items-end">
            <legend className="sr-only">Variant {i + 1}</legend>
            <label className="text-sm">Name<input className="input mt-1" required maxLength={60} value={v.name} onChange={e => patchVariant(v.key, { name: e.target.value })} /></label>
            <label className="text-sm">SKU<input className="input mt-1" maxLength={60} value={v.sku} onChange={e => patchVariant(v.key, { sku: e.target.value })} /></label>
            <label className="text-sm">Stock<input className="input mt-1" type="number" required min={0} step={1} inputMode="numeric"
              value={Number.isNaN(v.stock) ? "" : v.stock} onChange={e => patchVariant(v.key, { stock: e.target.value === "" ? NaN : Number(e.target.value) })} /></label>
            {v.id ? (
              <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" className="size-5" checked={v.is_active}
                onChange={e => patchVariant(v.key, { is_active: e.target.checked })} />Active</label>
            ) : (
              <button type="button" className="btn-line" disabled={variants.length === 1} onClick={() => {
                setVariants(variants.filter(x => x.key !== v.key));
                setImages(images.map(img => (img.variantKey === v.key ? { ...img, variantKey: null } : img)));
              }}>Remove</button>
            )}
          </fieldset>
        ))}
        <button type="button" className="btn-line" onClick={() => setVariants([...variants, newVariant()])}>Add variant</button>
      </section>

      <section className="card space-y-3">
        <h2 className="text-xl">Images</h2>
        <p className="text-sm">The first image is the thumbnail. Removed images are deleted when you save.</p>
        <label className="block text-sm">Upload images (up to 5 MB each)
          <input className="input mt-1 py-2" type="file" multiple accept={TYPES.join(",")} disabled={uploading}
            onChange={e => { const files = [...(e.target.files ?? [])]; e.target.value = ""; if (files.length) void upload(files); }} />
        </label>
        {uploading && <p className="text-sm" role="status">Uploading</p>}
        {!images.length && !uploading && <p className="text-sm text-ink/70">No images yet.</p>}
        <ol className="space-y-3">
          {images.map((img, i) => (
            <li key={img.key} className="flex gap-3 border-t border-ink/10 pt-3">
              <img src={img.url} alt={img.alt || `Image ${i + 1}`} className="size-20 shrink-0 rounded-md object-cover" />
              <div className="min-w-0 flex-1 space-y-2">
                <input className="input" placeholder="Describe the image" aria-label={`Alt text for image ${i + 1}`} maxLength={200}
                  value={img.alt} onChange={e => patchImage(img.key, { alt: e.target.value })} />
                <select className="input" aria-label={`Variant for image ${i + 1}`} value={img.variantKey ?? ""} onChange={e => patchImage(img.key, { variantKey: e.target.value || null })}>
                  <option value="">All variants</option>
                  {variants.map((v, n) => <option key={v.key} value={v.key}>{v.name || `Variant ${n + 1}`}</option>)}
                </select>
                <div className="flex flex-wrap gap-2">
                  <button type="button" className="btn-line" disabled={i === 0} onClick={() => move(i, i - 1)} aria-label={`Move image ${i + 1} earlier`}>Up</button>
                  <button type="button" className="btn-line" disabled={i === images.length - 1} onClick={() => move(i, i + 1)} aria-label={`Move image ${i + 1} later`}>Down</button>
                  <button type="button" className="btn-line text-ruby" onClick={() => setImages(images.filter(x => x.key !== img.key))}>Remove</button>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {product && (
        <ConfirmButton label="Delete product" disabled={busy} title="Delete this product for good?"
          body="Its variants, images and reviews are removed. Past orders keep the name and price. This cannot be undone. To only hide it, set the status to Archived."
          confirmLabel="Delete product" onConfirm={remove} />
      )}

      <div className="sticky bottom-0 space-y-2 border-t border-ink/10 bg-ivory py-3">
        <Notice result={result} />
        {result?.partial && <button type="button" className="btn-line" onClick={() => window.location.reload()}>Reload</button>}
        <button className="btn-dark w-full sm:w-auto" disabled={locked}>{busy ? "Saving" : product ? "Save product" : "Create product"}</button>
      </div>
    </form>
  );
}
