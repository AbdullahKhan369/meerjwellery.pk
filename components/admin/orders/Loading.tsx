export default function Loading() {
  return (
    <div role="status" aria-label="Loading" className="space-y-4">
      <div className="h-9 w-48 animate-pulse rounded bg-ink/10" />
      <div className="h-11 w-full animate-pulse rounded bg-ink/10" />
      {[0, 1, 2, 3, 4].map(i => <div key={i} className="h-16 animate-pulse rounded-lg bg-ink/5" />)}
    </div>
  );
}
