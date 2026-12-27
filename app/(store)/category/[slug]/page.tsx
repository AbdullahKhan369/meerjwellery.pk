import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Catalog from "@/components/store/catalog/Catalog";
import { getCategories, getProducts, withChildren, type Params } from "@/components/store/catalog/data";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Params> };
const find = async (params: Props["params"]) => {
  const [{ slug }, cats] = await Promise.all([params, getCategories()]);
  const cat = cats.find(c => c.slug === slug);
  if (!cat) notFound();
  return { cat, cats };
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { cat } = await find(params);
  const title = cat.name, description = `Shop ${cat.name} artificial jewellery. Cash on delivery across Pakistan.`;
  return { title, description, alternates: { canonical: `/category/${cat.slug}` },
    openGraph: { title, description, images: cat.image_url ? [cat.image_url] : undefined } };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { cat, cats } = await find(params);
  const ids = withChildren(cats, cat.id);
  const [query, products] = await Promise.all([searchParams, getProducts(ids)]);
  return <Catalog key={cat.id} title={cat.name} path={`/category/${cat.slug}`} products={products} cats={cats}
    subs={cats.filter(c => c.id !== cat.id && ids.includes(c.id))} params={query} />;
}
