import Link from "next/link";
import { BRIDAL_FALLBACK_IMAGE } from "./constants";

export default function BridalBanner({ image, href }: { image: string | null; href: string }) {
  return (
    <section className="hm-bridal">
      <img src={image || BRIDAL_FALLBACK_IMAGE} alt="" loading="lazy" className={image ? "hm-bridal-photo" : "hm-bridal-art"} />
      <div className="hm-bridal-copy">
        <h2>For the bride, and everyone beside her</h2>
        <p>Pick pieces for the mehndi, the barat and the valima.</p>
        <Link href={href} className="hm-cta">Shop bridal</Link>
      </div>
    </section>
  );
}
