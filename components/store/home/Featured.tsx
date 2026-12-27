import Link from "next/link";
import ProductCard from "@/components/shared/ProductCard";
import type { Product } from "@/lib/types";

export default function Featured({ products, heading, failed, href = "/shop", more = "See all jewellery" }: { products: Product[]; heading: string; failed: boolean; href?: string; more?: string }) {
  return (
    <section className="hm-featured">
      <div className="hm-head">
        <h2 className="hm-h2">{heading}</h2>
        <Link href={href} aria-label={more} className="hm-textlink">View all <span aria-hidden="true">↗</span></Link>
      </div>
      {products.length > 0 ? (
        <ul className="hm-products">
          {products.map(p => <li key={p.id}><ProductCard product={p} /></li>)}
        </ul>
      ) : (
        <p className="hm-empty" role={failed ? "alert" : undefined}>
          {failed ? "We could not load the pieces just now. Refresh the page to try again." : "New pieces are on the way. Please check back soon."}
        </p>
      )}
    </section>
  );
}
