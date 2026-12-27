import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProductCard from "@/components/shared/ProductCard";
import Details from "@/components/store/product/Details";
import Recent from "@/components/store/product/Recent";
import ProductView from "@/components/store/product/ProductView";
import Reviews from "@/components/store/product/Reviews";
import Stars from "@/components/store/product/Stars";
import { average, getInfoPages, getOrigin, getProduct, getRelated, getReviews, getSettings } from "@/components/store/product/data";
import { isSupabaseUrl } from "@/components/store/product/images";

type Props = { params: Promise<{ slug: string }> };

const summary = (text: string, name: string) => {
  const s = text.replace(/\s+/g, " ").trim() || name;
  return s.length > 155 ? `${s.slice(0, 154)}…` : s;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  if (!p) notFound();
  const [settings, origin] = await Promise.all([getSettings(), getOrigin()]);
  const url = `${origin}/product/${p.slug}`;
  const title = settings?.store_name ? `${p.name} | ${settings.store_name}` : p.name;
  const description = `Rs. ${(p.sale_price ?? p.price).toLocaleString("en-PK")}. ${summary(p.description, p.name)}`;
  const first = p.product_images?.[0];
  // Link previews often drop large files, so Supabase photos go through the resizer.
  const image = first && (isSupabaseUrl(first.url) ? `${origin}/_next/image?url=${encodeURIComponent(first.url)}&w=1200&q=75` : first.url);
  const images = image ? [{ url: image, alt: first.alt || p.name }] : [];
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", url, title, description, siteName: settings?.store_name, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function ProductPage({ params }: Props) {
  const p = await getProduct((await params).slug);
  if (!p) notFound();
  const [settings, pages, reviews, related, origin] = await Promise.all([
    getSettings(), getInfoPages(), getReviews(p.id), getRelated(p), getOrigin(),
  ]);
  const url = `${origin}/product/${p.slug}`;
  const number = settings?.whatsapp.replace(/\D/g, "") ?? "";
  const whatsapp = number && number !== "920000000000" ? number.replace(/^0/, "92") : null; // skip the schema placeholder

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.description || p.name,
    image: p.product_images?.map(i => i.url),
    sku: p.variants?.find(v => v.sku)?.sku ?? undefined,
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: "PKR",
      price: p.sale_price ?? p.price,
      availability: `https://schema.org/${p.variants?.some(v => v.stock > 0) ? "InStock" : "OutOfStock"}`,
    },
    aggregateRating: reviews?.length
      ? { "@type": "AggregateRating", ratingValue: Number(average(reviews).toFixed(1)), reviewCount: reviews.length }
      : undefined,
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 md:py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <nav aria-label="Breadcrumb" className="mb-4 text-sm">
        <Link href="/shop" className="inline-block py-2 underline">Back to shop</Link>
      </nav>

      <ProductView key={p.id} product={p} url={url} whatsapp={whatsapp}
        rating={reviews?.length ? (
          <a href="#reviews" className="mt-2 inline-flex items-center gap-2 text-sm underline">
            <Stars value={average(reviews)} /> {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
          </a>
        ) : null}>
        <Details description={p.description} pages={pages} settings={settings} />
      </ProductView>

      {/* Use the existing related selection and offer each piece independently. */}

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="mt-16">
          <h2 id="related-title" className="text-3xl md:text-4xl">Complete the look</h2>
          <div className="look-pair">
            {p.product_images?.[0] && <img src={p.product_images[0].url} alt={p.name} loading="lazy" />}
            <span>Pair <strong>{p.name}</strong> with a piece below. Each item is sold separately.</span>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
            {related.map(r => <div key={r.id} className="min-w-0"><ProductCard product={r} /></div>)}
          </div>
        </section>
      )}
      <Recent key={`recent:${p.id}`} current={p.id} />
      <Reviews productId={p.id} reviews={reviews} />
    </div>
  );
}
