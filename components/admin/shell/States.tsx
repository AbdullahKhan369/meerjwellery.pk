"use client";

export function Loading() {
  return <p role="status" className="card text-sm">Loading…</p>;
}

export function LoadError({ reset }: { reset: () => void }) {
  return (
    <div role="alert" className="card space-y-3">
      <h2 className="text-xl">This page could not load</h2>
      <p className="text-sm">Check your connection, then try again.</p>
      <button className="btn-dark" onClick={reset}>Try again</button>
    </div>
  );
}
