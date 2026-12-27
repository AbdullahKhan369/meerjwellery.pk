"use client";
import Link from "next/link";
import { useState, useTransition } from "react";
import { applySale, setStatus } from "@/app/admin/(panel)/products/actions";
import { pkr } from "@/lib/money";
import type { Category, Product } from "@/lib/types";
import { ConfirmButton, Notice } from "./ui";
import type { ActionResult } from "./util";

export default function ProductList({ products, categories }: { products: Product[]; categories: Category[] }) {
  const [picked, setPicked] = useState<string[]>([]);
  const [percent, setPercent] = useState("");
  const [result, setResult] = useState<ActionResult | null>(null);
  const [busy, start] = useTransition();
  const run = (action: () => Promise<ActionResult>) => start(async () => {
    try { const r = await action(); setResult(r); if (r.ok) setPicked([]); }
    catch { setResult({ ok: false, message: "Could not reach the server. Try again." }); }
  });
  const all = picked.length === products.length;
  const off = !picked.length || busy;

  return (
    <div className="space-y-3">
      <div className="admin-bulk card flex flex-wrap items-center gap-2">
        <label className="flex min-h-11 items-center gap-2 text-sm">
          <input type="checkbox" className="size-5" checked={all} onChange={() => setPicked(all ? [] : products.map(p => p.id))} />
          {picked.length ? `${picked.length} selected` : "Select all on this page"}
        </label>
        <button className="btn-line" disabled={off} onClick={() => run(() => setStatus(picked, "active"))}>Activate</button>
        <ConfirmButton label="Archive" disabled={off} className="btn-line" title="Archive selected products?"
          body="They disappear from the store. You can activate them again later." confirmLabel="Archive"
          onConfirm={() => run(() => setStatus(picked, "archived"))} />
        <label className="flex items-center gap-2 text-sm">% off
          <input className="input w-20" type="number" min={1} max={90} inputMode="numeric" value={percent} onChange={e => setPercent(e.target.value)} />
        </label>
        <button className="btn-line" disabled={off || !percent} onClick={() => run(() => applySale({ ids: picked }, Number(percent)))}>Apply sale</button>
        <button className="btn-line" disabled={off} onClick={() => run(() => applySale({ ids: picked }, null))}>Clear sale</button>
      </div>
      <Notice result={result} />
      <ul className="space-y-2">
        {products.map(p => {
          const img = [...(p.product_images ?? [])].sort((a, b) => a.sort_order - b.sort_order)[0];
          const variants = (p.variants ?? []).filter(v => v.is_active);
          const stock = variants.reduce((n, v) => n + v.stock, 0);
          return (
            <li key={p.id} className="admin-product card flex items-center gap-3 p-3">
              <input type="checkbox" className="size-5 shrink-0" aria-label={`Select ${p.name}`} checked={picked.includes(p.id)}
                onChange={e => setPicked(e.target.checked ? [...picked, p.id] : picked.filter(x => x !== p.id))} />
              <div className="size-16 shrink-0 overflow-hidden rounded-md bg-emerald/10">
                {img && <img src={img.url} alt="" loading="lazy" className="size-full object-cover" />}
              </div>
              <div className="min-w-0 flex-1">
                <Link href={`/admin/products/${p.id}`} className="block truncate font-medium underline-offset-4 hover:underline">{p.name}</Link>
                <p className="text-sm text-ink/70">
                  {pkr(p.sale_price ?? p.price)} {p.sale_price !== null && <><s>{pkr(p.price)}</s> <span className="text-ruby">Sale</span></>}
                </p>
                <p className="truncate text-sm text-ink/70">{categories.find(c => c.id === p.category_id)?.name ?? "No category"}</p>
              </div>
              <div className="shrink-0 text-right text-sm">
                <p className="capitalize">{p.status}</p>
                <p className={stock ? "text-ink/70" : "font-medium text-ruby"}>{stock ? `${stock} in stock` : "Out of stock"}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
