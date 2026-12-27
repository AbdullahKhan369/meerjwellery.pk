"use client";
import { useEffect, useRef } from "react";

/** Scroll-scrubbed image sequence. Frames: {dir}/000.webp ... */
export default function FrameSequence({ dir, count, width = 720, height = 960 }:
  { dir: string; count: number; width?: number; height?: number }) {
  const track = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const ctx = canvas.current!.getContext("2d")!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let want = 0, shown = -1, raf = 0;
    const draw = () => {
      raf = 0;
      const img = imgs[want];
      if (want !== shown && img?.complete && img.naturalWidth) { ctx.drawImage(img, 0, 0, width, height); shown = want; }
    };
    const request = () => { raf ||= requestAnimationFrame(draw); };
    const imgs = Array.from({ length: reduce ? 1 : count }, (_, i) => {
      const img = new Image();
      img.onload = request;
      img.decoding = "async";
      return img;
    });
    const onScroll = () => {
      const el = track.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
      want = Math.round(p * (imgs.length - 1));
      request();
    };
    // Let product photos load before downloading the full ring sequence.
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      imgs.forEach((img, i) => {
        img.src = `${dir}/${String(i).padStart(3, "0")}.webp`;
      });
      addEventListener("scroll", onScroll, { passive: true });
      onScroll();
    }, { rootMargin: "100% 0px" });
    observer.observe(track.current!);
    return () => {
      observer.disconnect();
      imgs.forEach(img => { img.onload = null; });
      removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [dir, count, width, height]);

  return (
    <div ref={track} className="h-[300svh] bg-ink motion-reduce:h-svh">
      <div className="sticky top-0 h-svh">
        <canvas ref={canvas} width={width} height={height} aria-label="Gold ruby ring turning" role="img" className="size-full object-contain" />
      </div>
    </div>
  );
}
