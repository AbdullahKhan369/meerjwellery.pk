import Link from "next/link";
import type { Category, Settings } from "@/lib/types";
import { socialHref, topLevel, whatsappHref } from "./links";

type Props = { settings: Settings | null; storeName: string; categories: Category[]; pages: { slug: string; title: string }[] };

export default function Footer({ settings, storeName, categories, pages }: Props) {
  const whatsapp = whatsappHref(settings?.whatsapp);
  const social = [
    { label: "Instagram", href: socialHref(settings?.instagram, "instagram.com") },
    { label: "Facebook", href: socialHref(settings?.facebook, "facebook.com") },
    { label: "WhatsApp", href: whatsapp },
  ].filter((s): s is { label: string; href: string } => Boolean(s.href));

  return (
    <footer className="sh-footer">
      <div className="sh-footer-grid">
        <div className="sh-footer-brand">
          <img src="/brand/logo.png" alt={storeName} width={180} height={180} loading="lazy" />
          <p className="sh-footer-name">{storeName}</p>
          <p>Artificial jewellery, paid in cash when it reaches your door.</p>
          {social.length > 0 && (
            <ul className="sh-social">
              {social.map(s => <li key={s.label}><a href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a></li>)}
            </ul>
          )}
        </div>
        <nav aria-label="Shop">
          <h2>Shop</h2>
          <ul>
            <li><Link href="/shop">All jewellery</Link></li>
            {topLevel(categories).slice(0, 6).map(c => <li key={c.id}><Link href={`/category/${c.slug}`}>{c.name}</Link></li>)}
          </ul>
        </nav>
        <nav aria-label="Help">
          <h2>Help</h2>
          <ul>
            <li><Link href="/track">Track order</Link></li>
            <li><Link href="/contact">Contact</Link></li>
            {pages.map(p => <li key={p.slug}><Link href={`/pages/${p.slug}`}>{p.title}</Link></li>)}
          </ul>
        </nav>
      </div>
      <p className="sh-legal">© {new Date().getFullYear()} {storeName}</p>
    </footer>
  );
}
