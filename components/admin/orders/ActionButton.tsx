"use client";
import { useId, useRef, useState, useTransition } from "react";
import type { Result } from "./result";

/** A button that runs a bound server action. Pass `confirm` to ask first in a modal dialog. */
export default function ActionButton({ action, label, className = "btn-line", confirm, context }: {
  action: () => Promise<Result>; label: string; className?: string;
  confirm?: { title: string; body: string; yes: string };
  /** Read by screen readers when the same label repeats down a list. */
  context?: string;
}) {
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  const run = () => start(async () => {
    setError("");
    try {
      const r = await action();
      if (r.error) setError(r.error);
      else dialog.current?.close();
    } catch {
      setError("That did not go through. Check your connection and try again.");
    }
  });
  const message = error && <p role="alert" className="mt-2 text-sm text-ruby">{error}</p>;
  return (
    <span className="inline-block">
      <button type="button" className={className} disabled={pending} aria-label={context ? `${label}: ${context}` : undefined}
        onClick={() => { setError(""); if (confirm) dialog.current?.showModal(); else run(); }}>
        {pending && !confirm ? "Saving…" : label}
      </button>
      {!confirm && message}
      {confirm && (
        <dialog ref={dialog} aria-labelledby={id} className="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-lg bg-ivory p-5 text-left text-ink backdrop:bg-ink/60">
          <h2 id={id} className="text-xl">{confirm.title}</h2>
          <p className="mt-2 text-sm">{confirm.body}</p>
          {message}
          <div className="mt-5 flex flex-wrap justify-end gap-2">
            <button type="button" className="btn-line" autoFocus onClick={() => dialog.current?.close()}>Go back</button>
            <button type="button" className="btn bg-ruby text-ivory" disabled={pending} onClick={run}>{pending ? "Working…" : confirm.yes}</button>
          </div>
        </dialog>
      )}
    </span>
  );
}
