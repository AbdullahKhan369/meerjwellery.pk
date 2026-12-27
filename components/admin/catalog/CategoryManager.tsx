"use client";
import { useState, useTransition, type FormEvent } from "react";
import { deleteCategory, saveCategory, type CategoryInput } from "@/app/admin/(panel)/categories/actions";
import { uploadImage } from "@/lib/admin/upload";
import type { Category } from "@/lib/types";
import { ConfirmButton, Notice } from "./ui";
import { type ActionResult, slugify } from "./util";

const TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
const blank: CategoryInput = { name: "", slug: "", parent_id: null, image_url: null, sort_order: 0, is_active: true };

export default function CategoryManager({ categories }: { categories: Category[] }) {
  const [form, setForm] = useState<CategoryInput | null>(null);
  const [slugEdited, setSlugEdited] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<ActionResult | null>(null);
  const [busy, start] = useTransition();
  const tops = categories.filter(c => !c.parent_id);
  const hasKids = (id?: string) => categories.some(c => c.parent_id === id);
  const set = (patch: Partial<CategoryInput>) => setForm(old => old && { ...old, ...patch });
  const open = (value: CategoryInput) => { setForm(value); setSlugEdited(!!value.id); setResult(null); };

  const run = (action: () => Promise<ActionResult>) => start(async () => {
    try { const r = await action(); setResult(r); if (r.ok) setForm(null); }
    catch { setResult({ ok: false, message: "Could not reach the server. Try again." }); }
  });

  async function upload(file: File) {
    if (!TYPES.includes(file.type) || file.size > 5 * 1024 * 1024) return setResult({ ok: false, message: "Use JPG, PNG, WebP or AVIF up to 5 MB." });
    setUploading(true);
    try { set({ image_url: await uploadImage(file, "categories") }); setResult(null); }
    catch (e) { setResult({ ok: false, message: (e as Error).message }); }
    setUploading(false);
  }

  const row = (c: Category) => (
    <div className="flex items-center gap-3">
      <div className="size-12 shrink-0 overflow-hidden rounded-md bg-emerald/10">{c.image_url && <img src={c.image_url} alt="" className="size-full object-cover" />}</div>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{c.name}</p>
        <p className="truncate text-sm text-ink/70">/category/{c.slug} (order {c.sort_order}){c.is_active ? "" : " Hidden"}{c.show_on_home ? " · On home page" : ""}</p>
      </div>
      <button className="btn-line" onClick={() => open(c)} aria-label={`Edit ${c.name}`}>Edit</button>
      {hasKids(c.id) ? (
        // explains the block instead of offering a delete that would fail
        <button className="btn-line" aria-label={`Why ${c.name} cannot be deleted`} onClick={() => setResult({ ok: false, message: `"${c.name}" has subcategories, which would be left without a parent. Move or delete them first, or untick Visible to hide it.` })}>Why no delete?</button>
      ) : (
        <ConfirmButton label="Delete" disabled={busy} title={`Delete "${c.name}"?`} body="Its products stay, but will have no category." confirmLabel="Delete category" onConfirm={() => run(() => deleteCategory(c.id))} />
      )}
    </div>
  );

  return (
    <div className="max-w-3xl space-y-4 p-4">
      <header className="flex items-center justify-between gap-3">
        <h1 className="text-3xl">Categories</h1>
        <button className="btn-dark" onClick={() => open({ ...blank, sort_order: tops.length })}>Add category</button>
      </header>
      <Notice result={result} />
      {form && (
        <form key={form.id ?? "new"} className="card space-y-3" onSubmit={(e: FormEvent) => { e.preventDefault(); run(() => saveCategory(form)); }}>
          <h2 className="text-xl">{form.id ? "Edit category" : "New category"}</h2>
          <label className="block text-sm">Name<input className="input mt-1" required autoFocus maxLength={80} value={form.name}
            onChange={e => set({ name: e.target.value, ...(slugEdited ? {} : { slug: slugify(e.target.value) }) })} /></label>
          <label className="block text-sm">Slug<input className="input mt-1" required maxLength={80} value={form.slug}
            onChange={e => { setSlugEdited(true); set({ slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, "-") }); }} /></label>
          <label className="block text-sm">Parent
            <select className="input mt-1" value={form.parent_id ?? ""} disabled={hasKids(form.id)} onChange={e => set({ parent_id: e.target.value || null })}>
              <option value="">None (top level)</option>
              {tops.filter(c => c.id !== form.id).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            {hasKids(form.id) && <span className="mt-1 block">It has subcategories, so it stays top level.</span>}
          </label>
          <label className="block text-sm">Order (lower shows first)<input className="input mt-1" type="number" required min={0} step={1} value={form.sort_order} onChange={e => set({ sort_order: Number(e.target.value) })} /></label>
          <label className="block text-sm">Image<input className="input mt-1 py-2" type="file" accept={TYPES.join(",")} disabled={uploading}
            onChange={e => { const file = e.target.files?.[0]; e.target.value = ""; if (file) void upload(file); }} /></label>
          {uploading && <p className="text-sm" role="status">Uploading</p>}
          {form.image_url && (
            <div className="flex items-center gap-3">
              <img src={form.image_url} alt="Category preview" className="size-20 rounded-md object-cover" />
              <button type="button" className="btn-line" onClick={() => set({ image_url: null })}>Remove image</button>
            </div>
          )}
          <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" className="size-5" checked={form.is_active} onChange={e => set({ is_active: e.target.checked })} />Visible in the store</label>
          <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" className="size-5" checked={!!form.show_on_home} onChange={e => set({ show_on_home: e.target.checked })} />Pin on home page (show its products)</label>
          <div className="flex gap-2">
            <button className="btn-dark" disabled={busy || uploading}>{busy ? "Saving" : "Save category"}</button>
            <button type="button" className="btn-line" onClick={() => setForm(null)}>Cancel</button>
          </div>
        </form>
      )}
      {!tops.length && <p className="card">No categories yet. Add one to group your products.</p>}
      <ul className="space-y-3">
        {tops.map(top => (
          <li key={top.id} className="card p-3">
            {row(top)}
            {hasKids(top.id) && (
              <ul className="mt-3 space-y-3 border-l-2 border-gold pl-3">
                {categories.filter(c => c.parent_id === top.id).map(c => <li key={c.id}>{row(c)}</li>)}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
