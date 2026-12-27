"use client";
import { useState, useTransition } from "react";
import { updateStock } from "@/app/admin/(panel)/inventory/actions";
import type { ActionResult } from "./util";

export default function StockRow({ id, stock, label }: { id: string; stock: number; label: string }) {
  const [value, setValue] = useState(String(stock));
  const [result, setResult] = useState<ActionResult | null>(null);
  const [busy, start] = useTransition();
  // follow the server value without losing the status message
  const [seen, setSeen] = useState(stock);
  if (seen !== stock) { setSeen(stock); setValue(String(stock)); }
  return (
    <form className="flex flex-col items-end gap-1" onSubmit={e => {
      e.preventDefault();
      start(async () => {
        try { setResult(await updateStock(id, stock, Number(value))); }
        catch { setResult({ ok: false, message: "Could not reach the server. Try again." }); }
      });
    }}>
      <div className="flex gap-2">
        <input className="input w-24" type="number" required min={0} step={1} inputMode="numeric" aria-label={`Stock for ${label}`} value={value}
          onChange={e => { setValue(e.target.value); setResult(null); }} />
        <button className="btn-line" disabled={busy || value === "" || Number(value) === stock}>{busy ? "Saving" : "Save"}</button>
      </div>
      <p aria-live="polite" className={`text-sm ${result && !result.ok ? "text-ruby" : ""}`}>{result?.message}</p>
    </form>
  );
}
