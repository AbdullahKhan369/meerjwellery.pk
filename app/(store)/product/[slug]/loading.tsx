export default function Loading() {
  return (
    <div role="status" className="mx-auto grid max-w-6xl gap-8 px-4 py-6 md:grid-cols-2 md:py-10">
      <span className="sr-only">Loading product</span>
      <div className="aspect-[4/5] animate-pulse rounded-lg bg-emerald/10" />
      <div className="grid content-start gap-4">
        <div className="h-10 w-3/4 animate-pulse rounded bg-emerald/10" />
        <div className="h-8 w-1/3 animate-pulse rounded bg-emerald/10" />
        <div className="h-12 animate-pulse rounded-full bg-emerald/10" />
      </div>
    </div>
  );
}
