import Link from "next/link";
import { pkr } from "@/lib/money";
import type { Settings } from "@/lib/types";

export type ServicePage = { slug: string; title: string; body: string };

const excerpt = (body: string) => {
  const first = body.replace(/[#*_>]/g, "").split("\n").map(l => l.trim()).find(Boolean) ?? "";
  return first.length > 110 ? `${first.slice(0, 110).replace(/\s+\S*$/, "")}…` : first;
};

/** Every claim here comes from store settings or admin-written pages. */
export default function ServiceStrip({ pages, settings }: { pages: ServicePage[]; settings: Settings | null }) {
  const delivery = !settings ? "Pay the rider when your order arrives."
    : settings.delivery_fee === 0 ? "Free delivery. Pay when your order arrives."
    : `Delivery ${pkr(settings.delivery_fee)}${settings.free_delivery_over !== null ? `, free from ${pkr(settings.free_delivery_over)}` : ""}.`;
  return (
    <section className="hm-services" aria-label="Ordering and help">
      <ul>
        <li><h3>Cash on delivery</h3><p>{delivery}</p></li>
        {pages.map(p => (
          <li key={p.slug}>
            <h3><Link href={`/pages/${p.slug}`}>{p.title}</Link></h3>
            <p>{excerpt(p.body) || <Link href={`/pages/${p.slug}`}>Read the details</Link>}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
