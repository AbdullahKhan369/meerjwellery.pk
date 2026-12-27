"use client";
import { useRef } from "react";
import type { ActionResult } from "./util";

export function Notice({ result }: { result: ActionResult | null }) {
  return (
    <div aria-live="polite">
      {result && <p className={`rounded-md border px-3 py-2 text-sm ${result.ok ? "border-emerald/30 bg-emerald/10" : "border-ruby/30 bg-ruby/10 text-ruby"}`}>{result.message}</p>}
    </div>
  );
}

/** Button that opens a modal dialog before running a destructive action. */
export function ConfirmButton({ label, title, body, confirmLabel, onConfirm, disabled, className = "btn-line text-ruby" }: {
  label: string; title: string; body: string; confirmLabel: string; onConfirm: () => void; disabled?: boolean; className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" className={className} disabled={disabled} onClick={() => ref.current?.showModal()}>{label}</button>
      <dialog ref={ref} aria-label={title} className="m-auto w-[min(26rem,92vw)] rounded-lg bg-ivory p-5 text-ink backdrop:bg-ink/60">
        <h2 className="text-xl">{title}</h2>
        <p className="mt-2 text-sm">{body}</p>
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <button type="button" className="btn-line" autoFocus onClick={() => ref.current?.close()}>Keep it</button>
          <button type="button" className="btn bg-ruby text-ivory" onClick={() => { ref.current?.close(); onConfirm(); }}>{confirmLabel}</button>
        </div>
      </dialog>
    </>
  );
}

export function LoadError({ reset }: { reset: () => void }) {
  return (
    <div className="card m-4" role="alert">
      <h2 className="text-xl">This page could not load</h2>
      <p className="mt-1 text-sm">Check your connection and that Supabase is reachable, then try again.</p>
      <button className="btn-dark mt-4" onClick={reset}>Try again</button>
    </div>
  );
}
