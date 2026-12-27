# NOTES-W1: shell and home page

## Read this first: NOT verified with the real toolchain
`npm install` failed in the build session (package registry blocked, ENOTFOUND).
So `npm run typecheck` and `npm run build` have **not** been run. Run both before shipping:

    npm install && npm run typecheck && npm run build

## Files
- app/layout.tsx, app/(store)/layout.tsx, app/(store)/page.tsx
- components/store/shell/** , components/store/home/**

## Built
- Header (transparent on home, ink after scroll; ivory and sticky elsewhere), announcement, mega panels,
  bag and wishlist counts, full-screen staggered mobile menu (native dialog), footer with policy pages,
  socials and WhatsApp (hidden while the setting is still the 920000000000 placeholder).
- Hero with gold/silver split (mouse, finger, arrow keys), silk ribbons, per-letter headline.
- Ring frame sequence with 3 beats, category row (pinned on desktop, swipe on phone), featured products
  (falls back to newest), craft story, bridal banner, service strip.
- Empty and load-failure states. All data comes from real Supabase queries; no mock data in the project.

## How it was tested
- A throwaway harness outside the project: esbuild + React, with stubs for Next, Supabase (sample rows)
  and GSAP, plus hand-written CSS in place of the Tailwind classes used by shared components.
- Screenshots at 1440x860, 390x844, 360x740, 360x640, 740x360. No horizontal scroll, no runtime errors.
  Mobile menu opens and closes with Escape; mega panel opens on hover.
- `tsc` against hand-written library stubs: the only errors reported were implicit-any ones caused by the
  stubs. This is not a real typecheck.

## Not tested (please check after install)
- GSAP behaviour: beat timing and the pinned category row.
- Real next/font (screenshots used a fallback serif instead of Bodoni Moda), Tailwind, next build, live database.
- LCP and smoothness on a real mid-range Android.

## Temporary
- Hero art is the gold ring frame, not jhumkas. **Silver is only a CSS filter** (the ruby turns grey too).
  To swap: put photos in public/hero/, edit components/store/home/constants.ts, set silverIsFiltered to false.
  Two photos with identical framing on an ink (#0B231C) background work best.
- Story, bridal and ring-beat copy was written by me; review it. The story paragraph is replaced by the first
  paragraph of the "about" page once that has text. The hero label "The Moonlight Edit" and button text are fixed.

## Admin content that shapes these pages
- First active banner: title (use `|` to choose the line break), subtitle, link. Its image is not used in the hero.
- Categories with "jhumk" / "bridal" in the slug drive those header links (otherwise they go to search).
- Category image_url feeds the mega panel, category row and bridal banner.

## For other slots
- `<main>` is already provided by app/(store)/layout.tsx; pages should not add another.
- Add-to-bag fly target: `[data-bag-target]` in the header. The bag also bumps when the count rises.
- Route changes get an opacity fade from the store layout.
- Admin pages can set `metadata.title` and get "Title | Store name".

## Packages
None added. React Bits code was not copied; SplitText and the staggered menu are own implementations.
