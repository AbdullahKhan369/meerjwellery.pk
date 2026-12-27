"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Category } from "@/lib/types";
import { CloseIcon } from "./Icons";
import { topLevel, type NavLink } from "./links";

type Props = { open: boolean; onClose: () => void; storeName: string; links: NavLink[]; categories: Category[]; whatsapp: string | null; wishCount: number };

/** Full-screen menu. A native dialog gives focus trapping and Escape; layers slide in one after another. */
export default function MobileMenu({ open, onClose, storeName, links, categories, whatsapp, wishCount }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = dialog.current!;
    if (open) {
      if (!el.open) el.showModal();
      document.documentElement.style.overflow = "hidden";
      // Two frames so the closed state is painted before the transition starts.
      let second = 0;
      const first = requestAnimationFrame(() => { second = requestAnimationFrame(() => setShown(true)); });
      return () => { cancelAnimationFrame(first); cancelAnimationFrame(second); };
    }
    setShown(false);
    document.documentElement.style.overflow = "";
    if (!el.open) return;
    const wait = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 420;
    const timer = setTimeout(() => el.close(), wait);
    return () => clearTimeout(timer);
  }, [open]);

  useEffect(() => () => { document.documentElement.style.overflow = ""; }, []);

  const step = (i: number) => ({ "--i": i }) as React.CSSProperties;
  const extra = topLevel(categories).filter(c => !links.some(l => l.href === `/category/${c.slug}`));

  return (
    <dialog ref={dialog} className="sh-menu" data-shown={shown} aria-label="Menu" onCancel={e => { e.preventDefault(); onClose(); }}
      onClose={() => { if (open) onClose(); }}>
      <span className="sh-layer sh-layer-gold" aria-hidden="true" />
      <span className="sh-layer sh-layer-emerald" aria-hidden="true" />
      {/* Following any link closes the menu, including a link to the current page. */}
      <div className="sh-panel" onClick={e => { if ((e.target as HTMLElement).closest("a")) onClose(); }}>
        <div className="sh-panel-top">
          <span className="sh-wordmark">{storeName}</span>
          <button type="button" className="sh-icon" onClick={onClose} aria-label="Close menu"><CloseIcon /></button>
        </div>
        <ul className="sh-big">
          <li style={step(0)}><Link href="/shop">Shop all jewellery</Link></li>
          <li style={step(1)}><Link href="/shop?sale=1">Shop sale</Link></li>
          {links.map((l, i) => <li key={l.label} style={step(i)}><Link href={l.href}>{l.label}</Link></li>)}
        </ul>
        {extra.length > 0 && (
          <ul className="sh-small" style={step(links.length)}>
            {extra.map(c => <li key={c.id}><Link href={`/category/${c.slug}`}>
              {c.image_url && <img src={c.image_url} alt="" loading="lazy" />}
              {c.name}
            </Link></li>)}
          </ul>
        )}
        <ul className="sh-foot" style={step(links.length + 1)}>
          <li><Link href="/search">Search</Link></li>
          <li><Link href="/wishlist">Wishlist{wishCount > 0 ? ` (${wishCount})` : ""}</Link></li>
          <li><Link href="/track">Track order</Link></li>
          <li><Link href="/contact">Contact</Link></li>
          {whatsapp && <li><a href={whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp</a></li>}
        </ul>
      </div>
    </dialog>
  );
}
