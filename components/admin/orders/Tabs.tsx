import Link from "next/link";
import Pending from "./Pending";

export type Tab = { label: string; href: string; active: boolean; count?: number };
export default function Tabs({ tabs, label }: { tabs: Tab[]; label: string }) {
  return (
    <nav aria-label={label}>
      <ul className="flex flex-wrap gap-2">
        {tabs.map(t => (
          <li key={t.label}>
            <Link href={t.href} aria-current={t.active ? "page" : undefined}
              className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-medium ${t.active ? "border-emerald bg-emerald text-ivory" : "border-ink/15 bg-white"}`}>
              {t.label}
              {t.count !== undefined && <span className="tabular-nums opacity-70">{t.count}</span>}
              <Pending />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
