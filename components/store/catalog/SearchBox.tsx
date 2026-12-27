"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";

export default function SearchBox({ initial }: { initial: string }) {
  const router = useRouter(), [value, setValue] = useState(initial), [pending, start] = useTransition();
  const sent = useRef(initial);
  const go = (v: string) => { sent.current = v; start(() => router.replace(v ? `/search?q=${encodeURIComponent(v)}` : "/search", { scroll: false })); };
  // follow outside navigation (header link, back button)
  useEffect(() => { if (initial !== sent.current) { sent.current = initial; setValue(initial); } }, [initial]);
  useEffect(() => {
    if (value.trim() === sent.current) return;
    const t = setTimeout(() => go(value.trim()), 250);
    return () => clearTimeout(t);
  });
  return (
    <form role="search" onSubmit={e => { e.preventDefault(); go(value.trim()); }}>
      <input type="search" autoFocus aria-label="Search jewellery" placeholder="Search jhumkas, bangles, sets" value={value}
        onChange={e => setValue(e.target.value)} className="input !min-h-12" />
      <p className="mt-1 h-5 text-sm" aria-live="polite">{pending ? "Searching…" : ""}</p>
      <div className="flex flex-wrap gap-2">
        {[["Under Rs. 500", "/shop?max=500"], ["Under Rs. 1000", "/shop?max=1000"], ["On sale", "/shop?sale=1"]].map(([label, href]) => (
          <Link key={href} href={href} className="rounded-full border border-current/25 px-4 py-2 text-sm">{label}</Link>
        ))}
      </div>
    </form>
  );
}
