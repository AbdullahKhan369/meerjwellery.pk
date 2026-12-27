import Link from "next/link";
import { qs } from "./format";
import Pending from "./Pending";

export default function Pagination({ page, total, size, path, params }:
  { page: number; total: number; size: number; path: string; params: Record<string, string> }) {
  const pages = Math.max(1, Math.ceil(total / size));
  if (total === 0) return null;
  const link = (p: number, label: string, off: boolean) => off
    ? <span aria-disabled="true" className="btn-line opacity-40">{label}</span>
    : <Link className="btn-line" href={`${path}${qs({ ...params, page: p })}`}>{label}<Pending /></Link>;
  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm">{(page - 1) * size + 1} to {Math.min(page * size, total)} of {total}</p>
      <div className="flex gap-2">
        {link(page - 1, "Previous", page <= 1)}
        {link(page + 1, "Next", page >= pages)}
      </div>
    </nav>
  );
}
