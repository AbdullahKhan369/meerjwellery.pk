import Link from "next/link";
import HeroArt from "./HeroArt";
import HeroMotion from "./HeroMotion";
import Ribbons from "./Ribbons";
import SplitText from "./SplitText";
import { HERO_FALLBACK } from "./constants";

export type HeroText = { title?: string | null; subtitle?: string | null; link?: string | null };

/** Two lines, second italic. An admin can force the break with "|" or a new line. */
export function splitTitle(title: string): string[] {
  const forced = title.split(/\s*(?:\||\n)\s*/).filter(Boolean);
  if (forced.length > 1) return [forced[0], forced.slice(1).join(" ")];
  const words = title.trim().split(/\s+/);
  if (words.length < 2) return [title.trim()];
  let best = 1;
  for (let i = 2; i < words.length; i++) {
    const gap = (k: number) => Math.abs(words.slice(0, k).join(" ").length - words.slice(k).join(" ").length);
    if (gap(i) < gap(best)) best = i;
  }
  return [words.slice(0, best).join(" "), words.slice(best).join(" ")];
}

export default function Hero({ banner }: { banner: HeroText | null }) {
  const title = banner?.title?.trim() || HERO_FALLBACK.title;
  const subtitle = banner?.subtitle?.trim() || HERO_FALLBACK.subtitle;
  const link = banner?.link?.trim() || HERO_FALLBACK.link;
  return (
    <section className="hm-hero">
      <Ribbons />
      <HeroMotion />
      <div className="hm-hero-grid">
        <HeroArt />
        <div className="hm-copy">
          <p className="hm-label">{HERO_FALLBACK.label}</p>
          <SplitText lines={splitTitle(title)} />
          <p className="hm-sub">{subtitle}</p>
          <Link href={link} className="hm-cta">{HERO_FALLBACK.cta}
            <svg width="25" height="16" viewBox="0 0 25 16" fill="none" stroke="currentColor" aria-hidden="true"><path d="M0 8h24m-7-7 7 7-7 7"/></svg>
          </Link>
        </div>
      </div>
    </section>
  );
}
