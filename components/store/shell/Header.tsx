"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useCart } from "@/lib/cart";
import { useWishlist } from "@/lib/wishlist";
import type { Category } from "@/lib/types";
import { AccountIcon, BagIcon, HeartIcon, MenuIcon, SearchIcon } from "./Icons";
import MobileMenu from "./MobileMenu";
import { navLinks } from "./links";

type Props = { storeName: string; announcement: string | null; whatsapp: string | null; categories: Category[] };

export default function Header({ storeName, announcement, whatsapp, categories }: Props) {
  const pathname = usePathname();
  const home = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const cartCount = useCart().reduce((n, i) => n + i.qty, 0);
  const wishCount = useWishlist().length;
  const links = navLinks(categories);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, [pathname]);

  useEffect(() => setMenu(false), [pathname]);

  // Bump the bag when something is added (not on first load from storage).
  const bag = useRef<HTMLSpanElement>(null);
  const previous = useRef<number | null>(null);
  useEffect(() => {
    if (previous.current !== null && cartCount > previous.current && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      bag.current?.animate([{ transform: "scale(1)" }, { transform: "scale(1.3)" }, { transform: "scale(1)" }], { duration: 420, easing: "ease-out" });
    }
    previous.current = cartCount;
  }, [cartCount]);

  const closePanel = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") (document.activeElement as HTMLElement | null)?.blur();
  };

  const browsing = home || ["/shop", "/wishlist"].includes(pathname) || pathname.startsWith("/category/");
  return (
    <>
    <header className="sh-header" data-home={home} data-scrolled={scrolled}>
      {announcement && <p className="sh-announce" title={announcement}><span>{announcement}</span></p>}
      <div className="sh-bar">
        <div className="sh-left">
          <button type="button" className="sh-icon sh-menu-btn" onClick={() => setMenu(true)} aria-label="Open menu" aria-haspopup="dialog" aria-expanded={menu}>
            <MenuIcon />
          </button>
          <Link href="/" className="sh-wordmark"><img src="/brand/mark.png" alt="" className="sh-logo" /><span>{storeName}</span></Link>
        </div>
        <nav className="sh-nav" aria-label="Main" onKeyDown={closePanel}>
          {links.map(link => (
            <div key={link.label} className="sh-nav-item">
              <Link href={link.href} className="sh-nav-link" aria-current={pathname === link.href ? "page" : undefined}
                onClick={e => e.currentTarget.blur()}>{link.label}</Link>
              {link.panel.length > 0 && (
                <div className="sh-mega">
                  <ul>
                    {link.panel.map(c => (
                      <li key={c.id}>
                        <Link href={`/category/${c.slug}`} onClick={e => e.currentTarget.blur()}>
                          <span className="sh-mega-img">{c.image_url && <img src={c.image_url} alt="" loading="lazy" />}</span>
                          {c.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </nav>
        <div className="sh-actions">
          <Link href="/search" className="sh-icon" aria-label="Search"><SearchIcon /></Link>
          <Link href="/track" className="sh-icon sh-wide" aria-label="Track your order"><AccountIcon /></Link>
          <Link href="/wishlist" className="sh-icon sh-wide" aria-label={`Wishlist, ${wishCount} saved`}>
            <HeartIcon />{wishCount > 0 && <span className="sh-count" aria-hidden="true">{wishCount}</span>}
          </Link>
          <Link href="/cart" className="sh-icon" aria-label={`Bag, ${cartCount} ${cartCount === 1 ? "item" : "items"}`} data-bag-target>
            <span ref={bag} className="sh-bag"><BagIcon />{cartCount > 0 && <span className="sh-count" aria-hidden="true">{cartCount}</span>}</span>
          </Link>
        </div>
      </div>
      <nav className="sh-cats" aria-label="Categories">
        <ul>
          {[["Home", "/"], ["Sale", "/shop?sale=1"], ["New arrivals", "/shop"],
            ...categories.filter(c => !c.parent_id).map(c => [c.name, `/category/${c.slug}`]),
            ["Under Rs. 500", "/shop?max=500"], ["Under Rs. 1000", "/shop?max=1000"],
            ["About us", "/pages/about"], ["Contact us", "/contact"]].map(([label, href]) => (
            <li key={href}><Link href={href} data-sale={label === "Sale" || undefined} aria-current={pathname === href ? "page" : undefined}>{label}</Link></li>
          ))}
        </ul>
      </nav>
      <MobileMenu open={menu} onClose={() => setMenu(false)} storeName={storeName} links={links}
        categories={categories} whatsapp={whatsapp} wishCount={wishCount} />
    </header>
    {browsing && (
      <nav className="sh-dock" aria-label="Shopping">
        <Link href="/" aria-current={home ? "page" : undefined}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10 12 3l9 7v11h-6v-7H9v7H3Z"/></svg>Home
        </Link>
        <Link href="/shop" aria-current={pathname === "/shop" ? "page" : undefined}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/></svg>Shop
        </Link>
        <Link href="/wishlist" aria-current={pathname === "/wishlist" ? "page" : undefined}>
          <HeartIcon />Wishlist{wishCount > 0 && <span className="sh-count">{wishCount}</span>}
        </Link>
        <Link href="/cart"><BagIcon />Bag{cartCount > 0 && <span className="sh-count">{cartCount}</span>}</Link>
      </nav>
    )}
    </>
  );
}
