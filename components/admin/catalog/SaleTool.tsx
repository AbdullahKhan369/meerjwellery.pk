"use client";
import { useState, useTransition } from "react";
import { applySale } from "@/app/admin/(panel)/products/actions";
import { ConfirmButton, Notice } from "./ui";
import type { ActionResult } from "./util";

export default function SaleTool({ options }: { options: { id: string; label: string }[] }) {
  const [categoryId, setCategory] = useState("");
  const [percent, setPercent] = useState("");
  const [result, setResult] = useState<ActionResult | null>(null);
  const [busy, start] = useTransition();
  const run = (value: number | null) => start(async () => {
    try { setResult(await applySale({ categoryId }, value)); }
    catch { setResult({ ok: false, message: "Could not reach the server. Try again." }); }
  });
  const n = Number(percent);
  const valid = Number.isInteger(n) && n >= 1 && n <= 90;
  return (
    <div className="card space-y-3">
      <label className="block text-sm">Category
        <select className="input mt-1" value={categoryId} onChange={e => setCategory(e.target.value)}>
          <option value="">Choose a category</option>
          {options.map(o => <option key={o.id} value={o.id}>{o.label}</option>)}
        </select>
      </label>
      <label className="block text-sm">Discount percent (1 to 90)
        <input className="input mt-1" type="number" min={1} max={90} inputMode="numeric" value={percent} onChange={e => setPercent(e.target.value)} />
      </label>
      <div className="flex flex-wrap gap-2">
        <ConfirmButton label={busy ? "Working" : "Apply sale"} className="btn-dark" disabled={busy || !categoryId || !valid}
          title={`Apply ${percent}% off?`} body="This replaces any sale price these products already have." confirmLabel="Apply sale" onConfirm={() => run(n)} />
        <ConfirmButton label="Clear sale" className="btn-line" disabled={busy || !categoryId}
          title="Clear the sale?" body="Every product in this category goes back to its regular price." confirmLabel="Clear sale" onConfirm={() => run(null)} />
      </div>
      <Notice result={result} />
    </div>
  );
}
