# W4: cart, checkout, orders, info pages

## Run these first (not run here)
Package installs were blocked in the build environment, so `next`, `@supabase/*` and `gsap` were never installed.
After merging: `npm install && npm run typecheck && npm run build`, then place one test order on a real Supabase project.

## What works (tested as described below)
- /cart: live price and stock check, quantity capped at stock (max 20), remove with Undo, subtotal, free-delivery bar.
- /checkout: guest COD, validation matching `place_order`, coupon preview, one send per tap, database messages shown,
  cart cleared only after success, then `router.replace` to /order/{token}.
- /order/[token]: noindex, split gold/silver celebration (new orders only), summary, optional WhatsApp link, track link.
- /track: order number + phone, status timeline, cancelled/returned state.
- /pages/[slug]: plain-text paragraphs, no HTML. /contact: WhatsApp, Instagram, Facebook.
- Loading, empty, error and not-found states.

## How it was tested
- Playwright in Chromium at 360px and 1280px, using a throwaway harness: stand-ins for `next/link`, `next/navigation`
  and Supabase, Tailwind 4.3.3, system fonts (Bodoni fell back to another serif).
- `schema.sql` on a local PostgreSQL 16 (auth/storage stubbed): coupon, place, get and track results matched the code.
  The PostgREST join `variants -> products(...)` was NOT exercised.
- TypeScript 6.0.3 strict against hand-written stand-in types (project pins 5.9.3). This is weaker than the real check.
- Not tested: `next build`, server rendering, real loading/error boundaries, reduced motion, a real phone.

## Assumptions for integration
- W1's `app/(store)/layout.tsx` provides `<main>`, header and footer. Sticky summaries sit at `top-24`.
- WhatsApp buttons stay hidden until `settings.whatsapp` is changed from the all-zero default.
- Cart adds come from W3/W2 via `cart.add` in `lib/cart.ts`.

## Known limits
- `lib/cart.ts` (frozen) does not sync between open tabs.
- `coupon_discount` returns only null for a bad code, so the message cannot say why.
- If the connection drops while ordering, the customer is told to check before retrying; the database has no
  idempotency key, so a retry could create a second order.

## Extra packages
None.
