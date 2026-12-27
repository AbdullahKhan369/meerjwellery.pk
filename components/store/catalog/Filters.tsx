"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useOptimistic, useRef, useTransition } from "react";
import s from "./catalog.module.css";

type Sub = { slug: string; name: string };

export default function Filters({ subs, count }: { subs: Sub[]; count: number }) {
  const router = useRouter(), path = usePathname(), current = useSearchParams().toString();
  const [query, setQuery] = useOptimistic(current);
  const [pending, start] = useTransition();
  const sheet = useRef<HTMLDialogElement>(null);
  const q = new URLSearchParams(query);

  function update(changes: Record<string, string>) {
    const next = new URLSearchParams(query);
    for (const [k, v] of Object.entries(changes)) v ? next.set(k, v) : next.delete(k);
    next.delete("show");
    start(() => { setQuery(next.toString()); router.replace(next.size ? `${path}?${next}` : path, { scroll: false }); });
  }
  const clear = () => update({ sub: "", min: "", max: "", stock: "", sale: "" });
  const active = ["sub", "min", "max", "stock", "sale"].filter(k => q.get(k)).length;

  const fields = (id: string) => (
    <div className="flex flex-col gap-4 lg:flex-row lg:flex-wrap lg:items-end">
      {subs.length > 0 && <label className="text-sm">Category
        <select className="input mt-1" value={q.get("sub") ?? ""} onChange={e => update({ sub: e.target.value })}>
          <option value="">All</option>{subs.map(c => <option key={c.slug} value={c.slug}>{c.name}</option>)}
        </select></label>}
      <fieldset className="text-sm"><legend>Price</legend>
        <div className="mt-1 flex flex-wrap gap-2">
          {["500", "1000", "2000"].map(v => {
            const on = q.get("max") === v && !q.get("min");
            return <button key={v} type="button" aria-pressed={on} onClick={() => update({ min: "", max: on ? "" : v })}
              className={`min-h-11 rounded-full border px-4 ${on ? "border-emerald bg-emerald text-ivory" : "border-ink/20"}`}>Under Rs. {Number(v).toLocaleString("en-PK")}</button>;
          })}
        </div></fieldset>
      <form key={`${q.get("min")}-${q.get("max")}`} className="flex items-end gap-2 text-sm" onSubmit={e => {
        e.preventDefault(); const f = new FormData(e.currentTarget);
        update({ min: String(f.get("min")), max: String(f.get("max")) });
      }}>
        {(["min", "max"] as const).map(k => <label key={k} htmlFor={id + k}>{k === "min" ? "From" : "To"} (Rs.)
          <input id={id + k} name={k} type="number" min="0" inputMode="numeric" defaultValue={q.get(k) ?? ""} className="input mt-1 !w-24" /></label>)}
        <button className="btn-line !min-h-11 !px-4">Apply</button>
      </form>
      {([["stock", "In stock"], ["sale", "On sale"]] as const).map(([k, label]) => <label key={k} className="flex min-h-11 items-center gap-2 text-sm">
        <input type="checkbox" className="size-5 accent-emerald" checked={q.get(k) === "1"} onChange={e => update({ [k]: e.target.checked ? "1" : "" })} />{label}</label>)}
    </div>
  );

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between gap-3">
        <button type="button" className="btn-line lg:!hidden" onClick={() => sheet.current?.showModal()}>Filters{active > 0 && ` (${active})`}</button>
        <p className="hidden text-sm lg:block" aria-live="polite">{pending ? "Updating…" : `${count} ${count === 1 ? "piece" : "pieces"}`}</p>
        <select aria-label="Sort products" className="input !w-auto" value={q.get("sort") ?? ""} onChange={e => update({ sort: e.target.value })}>
          <option value="">Newest</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option>
        </select>
      </div>
      <div className="mt-4 hidden lg:block">{fields("d-")}{active > 0 && <button type="button" onClick={clear} className="mt-2 min-h-11 text-sm underline">Clear filters</button>}</div>
      <dialog ref={sheet} aria-label="Filters" onClick={e => e.target === e.currentTarget && sheet.current?.close()}
        className={`${s.sheet} m-0 mt-auto max-h-[85svh] w-full max-w-none rounded-t-2xl bg-ivory p-0 text-ink backdrop:bg-ink/50`}>
        <div className="p-5">{fields("m-")}</div>
        <div className="sticky bottom-0 flex gap-3 border-t border-ink/10 bg-ivory p-4">
          <button type="button" className="btn-line" onClick={clear}>Clear</button>
          <button type="button" className="btn-dark flex-1" onClick={() => sheet.current?.close()}>{pending ? "Updating…" : `Show ${count} ${count === 1 ? "piece" : "pieces"}`}</button>
        </div>
      </dialog>
    </div>
  );
}
