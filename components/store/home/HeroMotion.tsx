"use client";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function HeroMotion() {
  const layer = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const hero = layer.current?.closest("section");
    if (!hero) return;
    gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
      const q = gsap.utils.selector(hero);
      gsap.timeline({ defaults: { ease: "expo.out", duration: 1.4 } })
        .from(q(".hm-circle"), { scale: 0.4, autoAlpha: 0 })
        .from(q(".hm-layer img"), { scale: 1.5, rotation: -18, autoAlpha: 0, duration: 1.8 }, 0.15)
        .from(q(".hm-label, .hm-sub"), { y: 12, autoAlpha: 0, stagger: 0.08, duration: .65 }, 0.15);
      gsap.to(q(".hm-layer img"), { y: -8, duration: 3, ease: "sine.inOut", repeat: -1, yoyo: true });
      // Keep the mobile shopping link readable as the next section enters.
      if (!matchMedia("(min-width: 900px)").matches) return;
      const scroll = { trigger: hero, start: "top top", end: "bottom top", scrub: 0.6 };
      gsap.to(q(".hm-art"), { yPercent: 18, scale: 1.12, ease: "none", scrollTrigger: scroll });
      gsap.to(q(".hm-copy"), { yPercent: -22, autoAlpha: 0.15, ease: "none", scrollTrigger: { ...scroll } });
      gsap.utils.toArray<HTMLElement>(q(".hm-spark")).forEach((s, i) =>
        gsap.fromTo(s, { scale: 0, rotation: 0 }, { scale: 1, rotation: 90, duration: 0.8, repeat: -1, yoyo: true, repeatDelay: 1.2 + i * 0.4, delay: i * 0.6, ease: "power2.inOut" }));
    });
  }, { scope: layer });
  return (
    <div ref={layer} className="hm-sparks" aria-hidden="true">
      {[["58%", "32%"], ["82%", "26%"], ["88%", "62%"], ["63%", "70%"]].map(([left, top]) => <i key={left} className="hm-spark" style={{ left, top }} />)}
    </div>
  );
}
