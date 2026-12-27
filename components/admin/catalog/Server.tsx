import Link from "next/link";

export function Loading() {
  return (
    <div className="space-y-3 p-4" role="status">
      <span className="sr-only">Loading</span>
      {[0, 1, 2, 3, 4].map(i => <div key={i} className="h-14 animate-pulse rounded-lg bg-ink/10" />)}
    </div>
  );
}

export function Pager({ page, pages, params, path }: { page: number; pages: number; params: Record<string, string>; path: string }) {
  if (pages <= 1) return null;
  const href = (n: number) => `${path}?${new URLSearchParams({ ...params, page: String(n) })}`;
  return (
    <nav aria-label="Pages" className="flex items-center justify-between gap-3">
      {page > 1 ? <Link className="btn-line" href={href(page - 1)}>Previous</Link> : <span />}
      <span className="text-sm">Page {page} of {pages}</span>
      {page < pages ? <Link className="btn-line" href={href(page + 1)}>Next</Link> : <span />}
    </nav>
  );
}
