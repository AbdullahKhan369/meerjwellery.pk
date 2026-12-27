"use client";
import { useEffect, useRef } from "react";
import { HERO_ART } from "./constants";

/** Split circle: gold left of the line, silver right. The line follows a mouse anywhere in the hero,
 *  a finger on the art (vertical scrolling stays native), or the arrow keys. */
export default function HeroArt() {
  const root = useRef<HTMLDivElement>(null);
  const range = useRef<HTMLInputElement>(null);
  const touched = useRef(false);
  const sweep = useRef(0);

  const set = (percent: number) => {
    const v = Math.min(96, Math.max(4, percent));
    root.current?.style.setProperty("--split", `${v}%`);
    if (range.current) range.current.value = String(Math.round(v));
  };
  const take = () => { touched.current = true; cancelAnimationFrame(sweep.current); };
  const follow = (clientX: number) => {
    const r = root.current!.getBoundingClientRect();
    take();
    set(((clientX - r.left) / r.width) * 100);
  };

  useEffect(() => {
    const hero = root.current!.closest("section")!;
    const move = (e: PointerEvent) => { if (e.pointerType === "mouse") follow(e.clientX); };
    hero.addEventListener("pointermove", move);

    // One entrance sweep, so people see that the line moves.
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      let start = 0;
      const tick = (now: number) => {
        start ||= now;
        const t = Math.min(1, Math.max(0, (now - start - 500) / 1400));
        const eased = 1 - Math.pow(1 - t, 4);
        set(88 - 38 * eased);
        if (t < 1 && !touched.current) sweep.current = requestAnimationFrame(tick);
      };
      sweep.current = requestAnimationFrame(tick);
    }
    return () => { hero.removeEventListener("pointermove", move); cancelAnimationFrame(sweep.current); };
  }, []);

  return (
    <div ref={root} className="hm-art"
      onPointerDown={e => follow(e.clientX)}
      onPointerMove={e => { if (e.pointerType !== "mouse" && e.buttons) follow(e.clientX); }}>
      <div className="hm-circle" aria-hidden="true" />
      <div className="hm-layer hm-gold">
        <img src={HERO_ART.gold} alt={HERO_ART.alt} width={HERO_ART.width} height={HERO_ART.height} fetchPriority="high" draggable={false} />
      </div>
      <div className={HERO_ART.silverIsFiltered ? "hm-layer hm-silver hm-silver-filter" : "hm-layer hm-silver"} aria-hidden="true">
        <img src={HERO_ART.silver} alt="" width={HERO_ART.width} height={HERO_ART.height} draggable={false} />
      </div>
      <div className="hm-split" aria-hidden="true"><span className="hm-knob" /></div>
      <input ref={range} className="hm-range" type="range" min={4} max={96} defaultValue={50}
        aria-label="Compare gold and silver tone" onChange={e => { take(); set(Number(e.target.value)); }} />
      <p className="hm-tones" aria-hidden="true"><span>Gold</span><span>Silver</span></p>
    </div>
  );
}
