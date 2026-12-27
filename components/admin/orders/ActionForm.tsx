"use client";
import { startTransition, useActionState } from "react";
import type { Result } from "./result";

/** Submits through a server action without React's automatic form reset, so typed values survive an error. */
export default function ActionForm({ action, submit, className, children }:
  { action: (prev: Result, data: FormData) => Promise<Result>; submit: string; className?: string; children: React.ReactNode }) {
  const [state, run, pending] = useActionState(action, {});
  return (
    <form method="post" className={className} onSubmit={e => {
      e.preventDefault();
      const data = new FormData(e.currentTarget);
      startTransition(() => run(data));
    }}>
      {children}
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className="btn-dark" disabled={pending}>{pending ? "Saving…" : submit}</button>
        <p aria-live="polite" className={`text-sm ${state.error ? "text-ruby" : "text-emerald"}`}>{pending ? "" : state.error ?? state.ok}</p>
      </div>
    </form>
  );
}
