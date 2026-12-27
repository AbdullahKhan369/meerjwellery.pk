import type { Metadata } from "next";
import Catalog from "@/components/store/catalog/Catalog";
import { getCategories, getProducts, type Params } from "@/components/store/catalog/data";

export const metadata: Metadata = { title: "Shop all jewellery", description: "Browse all artificial jewellery. Cash on delivery across Pakistan.", alternates: { canonical: "/shop" } };

export default async function Shop({ searchParams }: { searchParams: Promise<Params> }) {
  const [params, cats, products] = await Promise.all([searchParams, getCategories(), getProducts()]);
  return <Catalog title="All jewellery" path="/shop" products={products} cats={cats} subs={cats} params={params} />;
}
