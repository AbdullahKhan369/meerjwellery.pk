"use client";
export function Loading() {
  return <main aria-busy="true" aria-label="Loading products" className="mx-auto grid max-w-7xl grid-cols-2 gap-3 px-4 py-8 sm:grid-cols-3 sm:px-6 lg:grid-cols-4">
    {Array.from({ length: 8 }, (_, i) => <div key={i} className="aspect-[4/5] animate-pulse bg-emerald/10" />)}
  </main>;
}
export function Failed({ reset }: { reset: () => void }) {
  return <main className="px-4 py-20 text-center"><p role="alert" className="mb-4">Products could not load. Check your connection and try again.</p>
    <button className="btn-dark" onClick={reset}>Try again</button></main>;
}
