"use client";
import Image from "next/image";
import { useRef, useState, type PointerEvent, type RefObject } from "react";
import type { ProductImage } from "@/lib/types";
import { isSupabaseUrl } from "./images";

/**
 * Swipe is native scroll-snap. Mouse users zoom by hovering. Tapping opens a full-screen view.
 * No touch-action or viewport restrictions anywhere, so browser pinch zoom always works.
 * Parent passes key={variant id}, so a variant change starts again at the first photo.
 */
export default function Gallery({ images, name, frame }: { images: ProductImage[]; name: string; frame: RefObject<HTMLDivElement | null> }) {
  const track = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const [zoomed, setZoomed] = useState(false);

  if (!images.length)
    return <div ref={frame} className="grid aspect-[4/5] place-items-center rounded-lg bg-emerald/10 text-sm">Photo coming soon</div>;

  const alt = (i: number) => images[i]!.alt || `${name}, photo ${i + 1}`;
  const scrollTo = (i: number) => {
    const el = track.current;
    if (!el) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: i * el.clientWidth, behavior: reduce ? "auto" : "smooth" });
  };
  const hover = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== "mouse") return;
    const img = e.currentTarget.querySelector("img");
    if (!img) return;
    const r = e.currentTarget.getBoundingClientRect();
    img.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
    img.style.transform = "scale(2.2)";
  };
  const unhover = (e: PointerEvent<HTMLButtonElement>) => {
    const img = e.currentTarget.querySelector("img");
    if (img) img.style.transform = "";
  };
  const show = (i: number) => { setIndex(i); setZoomed(false); setOpen(true); dialog.current?.showModal(); };
  const step = (d: number) => {
    const next = (index + d + images.length) % images.length;
    setIndex(next); setZoomed(false); scrollTo(next);
  };

  return (
    <div className="min-w-0">
      <div ref={frame} className="relative">
        <div ref={track}
          onScroll={e => { const el = e.currentTarget; if (!open && el.clientWidth) setIndex(Math.round(el.scrollLeft / el.clientWidth)); }}
          className="flex snap-x snap-mandatory overflow-x-auto rounded-lg bg-emerald/10 [scrollbar-width:none]">
          {images.map((img, i) => (
            <button key={img.id} type="button" onClick={() => show(i)} onPointerMove={hover} onPointerLeave={unhover}
              tabIndex={i === index ? 0 : -1} aria-label={`Enlarge: ${alt(i)}`}
              className="relative aspect-[4/5] w-full shrink-0 snap-center cursor-zoom-in overflow-hidden">
              <Image src={img.url} alt={alt(i)} fill sizes="(min-width: 768px) 50vw, 100vw" unoptimized={!isSupabaseUrl(img.url)}
                loading={i === 0 ? "eager" : "lazy"} fetchPriority={i === 0 ? "high" : "auto"}
                className="object-cover transition-transform duration-200" />
            </button>
          ))}
        </div>
        {images.length > 1 && (
          <p aria-live="polite" className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-ink/70 px-3 py-1 text-xs text-ivory">
            {index + 1} of {images.length}
          </p>
        )}
      </div>

      {images.length > 1 && (
        <ul className="mt-3 flex gap-2 overflow-x-auto p-1">
          {images.map((img, i) => (
            <li key={img.id} className="shrink-0">
              <button type="button" onClick={() => scrollTo(i)} aria-label={`Show photo ${i + 1}`} aria-current={i === index}
                className={`relative block size-16 overflow-hidden rounded-md border-2 ${i === index ? "border-gold" : "border-transparent opacity-70"}`}>
                <Image src={img.url} alt="" fill sizes="64px" unoptimized={!isSupabaseUrl(img.url)} className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <dialog ref={dialog} onClose={() => { setOpen(false); scrollTo(index); }} aria-label={`${name}, enlarged photo`}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-ink p-0 text-ivory backdrop:bg-ink">
        {open && (
          <div className="flex h-full flex-col">
            <div className="min-h-0 flex-1 overflow-auto">
              <button type="button" onClick={() => setZoomed(z => !z)} aria-pressed={zoomed} aria-label={zoomed ? "Zoom out" : "Zoom in"}
                className={zoomed ? "block w-[250%] cursor-zoom-out" : "block h-full w-full cursor-zoom-in"}>
                {/* Original file, so zooming shows real detail. */}
                <img src={images[index]!.url} alt={alt(index)} className={zoomed ? "w-full" : "h-full w-full object-contain"} />
              </button>
            </div>
            <div className="flex items-center justify-between gap-2 p-3">
              {images.length > 1 ? <button type="button" className="btn-line" onClick={() => step(-1)}>Previous</button> : <span />}
              <button type="button" className="btn-gold" onClick={() => dialog.current?.close()}>Close</button>
              {images.length > 1 ? <button type="button" className="btn-line" onClick={() => step(1)}>Next</button> : <span />}
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
