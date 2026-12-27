"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { signOut } from "@/app/admin/login/actions";

const LINKS = [
  ["/admin", "Dashboard"], ["/admin/orders", "Orders"], ["/admin/products", "Products"],
  ["/admin/categories", "Categories"], ["/admin/inventory", "Inventory"], ["/admin/coupons", "Coupons"],
  ["/admin/reviews", "Reviews"], ["/admin/customers", "Customers"], ["/admin/content", "Content"],
  ["/admin/settings", "Settings"],
] as const;

function Nav({ email, onNavigate }: { email: string; onNavigate?: () => void }) {
  const path = usePathname();
  return (
    <>
      <nav aria-label="Admin" className="flex-1 overflow-y-auto">
        <ul className="space-y-1">
          {LINKS.map(([href, label]) => {
            const active = href === "/admin" ? path === href : path === href || path.startsWith(`${href}/`);
            return (
              <li key={href}>
                <Link href={href} onClick={onNavigate} aria-current={active ? "page" : undefined}
                  className={`flex min-h-11 items-center rounded-md px-3 text-sm ${active ? "bg-emerald font-medium text-champagne" : "text-ivory/80 hover:bg-ivory/10"}`}>
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="border-t border-ivory/15 pt-3 text-sm text-ivory/80">
        <p className="truncate px-3 text-xs" title={email}>{email}</p>
        <Link href="/" className="mt-2 flex min-h-11 items-center px-3 hover:text-champagne">View store</Link>
        <form action={signOut}>
          <button className="flex min-h-11 w-full items-center px-3 hover:text-champagne">Sign out</button>
        </form>
      </div>
    </>
  );
}

export default function AdminShell({ storeName, email, children }: { storeName: string; email: string; children: React.ReactNode }) {
  const drawer = useRef<HTMLDialogElement>(null);
  const close = () => drawer.current?.close();
  const name = <p className="truncate font-display text-xl text-champagne">{storeName}</p>;

  // An open modal keeps the page inert even when hidden, so close it on desktop widths.
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 64rem)");
    const onChange = () => { if (wide.matches) drawer.current?.close(); };
    wide.addEventListener("change", onChange);
    return () => wide.removeEventListener("change", onChange);
  }, []);

  return (
    <div className="min-h-svh lg:pl-60">
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col gap-4 bg-ink p-3 lg:flex">
        <div className="px-3 pt-2">{name}</div>
        <Nav email={email} />
      </aside>

      <header className="sticky top-0 z-20 flex items-center justify-between gap-3 bg-ink px-4 py-2 lg:hidden">
        {name}
        <button type="button" onClick={() => drawer.current?.showModal()} aria-haspopup="dialog"
          className="min-h-11 shrink-0 rounded-md px-3 text-sm text-ivory">☰ &nbsp; Menu</button>
      </header>

      <dialog ref={drawer} aria-label="Menu" onClick={e => { if (e.target === e.currentTarget) close(); }}
        className="m-0 h-dvh max-h-none w-72 max-w-[85vw] bg-ink backdrop:bg-ink/60 lg:hidden">
        <div className="flex h-full flex-col gap-3 p-3">
          <button type="button" onClick={close} className="min-h-11 self-end rounded-md px-3 text-sm text-ivory">Close</button>
          <Nav email={email} onNavigate={close} />
        </div>
      </dialog>

      <main className="mx-auto max-w-5xl p-4 lg:p-8">{children}</main>
    </div>
  );
}
