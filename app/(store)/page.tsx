import "@/components/store/home/home.css";
import ShopGallery from "@/components/store/home/ShopGallery";
import Recent from "@/components/store/product/Recent";
import BridalBanner from "@/components/store/home/BridalBanner";
import CategoryReveal from "@/components/store/home/CategoryReveal";
import Featured from "@/components/store/home/Featured";
import Hero, { type HeroText } from "@/components/store/home/Hero";
import RingStory from "@/components/store/home/RingStory";
import ServiceStrip, { type ServicePage } from "@/components/store/home/ServiceStrip";
import Link from "next/link";
import { getCategories, getSettings, query } from "@/components/store/shell/data";
import { categoryHref, findCategory, topLevel } from "@/components/store/shell/links";
import { PRODUCT_SELECT, type Product } from "@/lib/types";

const SERVICE_SLUGS = ["shipping", "returns", "size-guide"];

async function getFeatured() {
  const featured = await query<Product[]>(db => db.from("products").select(PRODUCT_SELECT)
    .eq("status", "active").eq("is_featured", true).order("created_at", { ascending: false }).limit(8));
  if (featured.data?.length) return { ...featured, heading: "Picked for you" };
  // Nothing marked as featured yet: show the newest pieces instead of an empty shelf.
  const newest = await query<Product[]>(db => db.from("products").select(PRODUCT_SELECT)
    .eq("status", "active").order("created_at", { ascending: false }).limit(8));
  return { ...newest, heading: "New in" };
}

export default async function Home() {
  const [banners, categories, featured, pages, settings] = await Promise.all([
    query<HeroText[]>(db => db.from("banners").select("title,subtitle,link").eq("is_active", true).order("sort_order").limit(1)),
    getCategories(),
    getFeatured(),
    query<ServicePage[]>(db => db.from("pages").select("slug,title,body").in("slug", ["about", ...SERVICE_SLUGS])),
    getSettings(),
  ]);

  const all = categories.data ?? [];
  const tops = topLevel(all);
  const pinned = await Promise.all(all.filter(c => c.show_on_home).map(async c => {
    const ids = [c.id, ...all.filter(k => k.parent_id === c.id).map(k => k.id)];
    const { data } = await query<Product[]>(db => db.from("products").select(PRODUCT_SELECT)
      .eq("status", "active").in("category_id", ids).order("created_at", { ascending: false }).limit(8));
    return { category: c, products: data ?? [] };
  }));
  const page = (slug: string) => pages.data?.find(p => p.slug === slug);

  return (
    <>
      <Hero banner={banners.data?.[0] ?? null} />
      <nav className="hm-shortcuts" aria-label="Shop by price">
        <Link href="/shop?sale=1">Shop sale</Link>
        <Link href="/shop?max=500">Under Rs. 500</Link>
        <Link href="/shop?max=1000">Under Rs. 1,000</Link>
      </nav>
      {tops.length > 0 && <CategoryReveal categories={tops} />}
      <Featured products={featured.data ?? []} heading={featured.heading} failed={featured.failed} />
      <ShopGallery products={Array.from(new Map([...(featured.data ?? []), ...pinned.flatMap(x => x.products)].map(p => [p.id, p])).values()).slice(0, 6)} />
      <RingStory />
      {pinned.filter(x => x.products.length > 0).map(({ category, products }) => (
        <Featured key={category.id} products={products} heading={category.name} failed={false} href={`/category/${category.slug}`} more={`See all ${category.name}`} />
      ))}
      <Link href="/shop" aria-label="Shop all jewellery" className="hm-showroom">
        <img src="/brand/showroom.webp" alt="Ruby and pearl necklace with jhumkas in the Meer Jewellery showroom" width={1672} height={941} loading="lazy" className="block h-auto w-full" />
        <span>Shop all jewellery <span aria-hidden="true">↗</span></span>
      </Link>
      {findCategory(all, "bridal") && <BridalBanner image={findCategory(all, "bridal")?.image_url ?? null} href={categoryHref(all, "bridal")} />}
      <Recent />
      <ServiceStrip settings={settings} pages={SERVICE_SLUGS.map(page).filter((p): p is ServicePage => Boolean(p))} />
    </>
  );
}
