"use client";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";
import FrameSequence from "@/components/shared/FrameSequence";

gsap.registerPlugin(useGSAP, ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

const BEATS = [
  { title: "Turn it in the light", text: "Keep scrolling and watch the gold catch and let go." },
  { title: "A deep red centre", text: "One oval stone, with two small leaves of red beside it." },
  { title: "Detail up close", text: "Three slim bands cross over and gather under the setting." },
];

export default function RingStory() {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const beats = gsap.utils.toArray<HTMLElement>(".hm-beat", root.current!);
      const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: 0.4 } });
      beats.forEach((beat, i) => {
        tl.fromTo(beat, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.6 }, i * 2);
        if (i < beats.length - 1) tl.to(beat, { autoAlpha: 0, y: -40, duration: 0.5 }, i * 2 + 1.5);
      });
      tl.to({}, { duration: 0.6 }); // hold the last beat
    });
  }, { scope: root });

  return (
    <section ref={root} className="hm-ring" aria-label="The ring, up close">
      <FrameSequence dir="/frames" count={60} />
      <div className="hm-beats">
        <div className="hm-beats-pin">
          {BEATS.map(b => (
            <div key={b.title} className="hm-beat">
              <h2>{b.title}</h2>
              <p>{b.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
