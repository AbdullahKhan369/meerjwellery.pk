"use client";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { useRef } from "react";
import type { Category } from "@/lib/types";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** Desktop: the section pins and the row travels sideways as you scroll. Phone: a native swipe row. */
export default function CategoryReveal({ categories }: { categories: Category[] }) {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLUListElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 900px) and (prefers-reduced-motion: no-preference)", () => {
      const section = root.current!, row = track.current!;
      // Switch to the pinned layout before measuring: card widths differ there.
      section.dataset.pinned = "true";
      const distance = () => Math.max(0, row.offsetWidth - section.clientWidth);
      if (distance() < 1) {
        delete section.dataset.pinned;
        return;
      }
      const tween = gsap.to(row, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: { trigger: section, start: "top top", end: () => `+=${distance()}`, pin: true, scrub: 0.5, invalidateOnRefresh: true },
      });
      // A focused card must be on screen for keyboard users.
      const onFocus = (e: FocusEvent) => {
        const card = (e.target as HTMLElement).closest("li");
        const st = tween.scrollTrigger;
        if (!card || !st || !(e.target as HTMLElement).matches(":focus-visible")) return;
        const offset = card.getBoundingClientRect().left - row.getBoundingClientRect().left - parseFloat(getComputedStyle(row).paddingLeft);
        const progress = gsap.utils.clamp(0, 1, offset / distance());
        window.scrollTo({ top: st.start + progress * (st.end - st.start) });
      };
      row.addEventListener("focusin", onFocus);
      return () => { row.removeEventListener("focusin", onFocus); delete section.dataset.pinned; };
    });
  }, { scope: root, dependencies: [categories.length] });

  return (
    <section ref={root} className="hm-cats">
      <h2 className="hm-h2">Shop by category</h2>
      <div className="hm-cats-window">
        <ul ref={track} className="hm-cats-row">
          {categories.map(c => (
            <li key={c.id}>
              <Link href={`/category/${c.slug}`} className="hm-cat">
                <span className="hm-cat-img">
                  {c.image_url ? <img src={c.image_url} alt="" loading="lazy" /> : <span className="hm-cat-blank" aria-hidden="true">{c.name.charAt(0)}</span>}
                </span>
                <span className="hm-cat-name">{c.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
