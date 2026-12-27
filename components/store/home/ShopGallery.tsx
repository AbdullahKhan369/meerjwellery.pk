import Link from "next/link";
import type { Product } from "@/lib/types";
import { pkr } from "@/lib/money";
import QuickShop from "../product/QuickShop";

export default function ShopGallery({ products }: { products: Product[] }) {
  const photos = products.flatMap(product => {
    const images = [...(product.product_images ?? [])].sort((a,b) => a.sort_order - b.sort_order);
    return images.length ? [{product, image: images[1] ?? images[0]}] : [];
  });
  if (!photos.length) return null;
  return <section className="shop-gallery" aria-label="Shoppable gallery">
    <h2>Shop the gallery</h2>
    <ul>{photos.map(({product, image}) => <li key={product.id}>
      <Link href={`/product/${product.slug}`}>
        <img src={image.url} alt={image.alt || product.name} loading="lazy" />
        <span>{product.name} <small>{pkr(product.sale_price ?? product.price)} ↗</small></span>
      </Link>
      <QuickShop product={product}/>
    </li>)}</ul>
  </section>;
}
