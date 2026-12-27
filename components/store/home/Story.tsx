import Link from "next/link";
import { STORY_IMAGE } from "./constants";

export default function CraftStory({ about }: { about: string | null }) {
  const own = about?.trim().split(/\n\s*\n/)[0].replace(/[#*_]/g, "").trim();
  const text = !own
    ? "Jhumkas that move when you laugh, a ring that finds the light when you pour the chai. We choose pieces for how they look worn, not only how they look in a box."
    : own.length > 340 ? `${own.slice(0, 340).replace(/\s+\S*$/, "")}…` : own;
  return (
    <section className="hm-story">
      <div className="hm-arch"><img src={STORY_IMAGE} alt="" loading="lazy" width={720} height={960} /></div>
      <div>
        <h2 className="hm-h2">The old shapes, for new evenings</h2>
        <p>{text}</p>
        <Link href="/pages/about" className="hm-textlink">About us</Link>
      </div>
    </section>
  );
}
