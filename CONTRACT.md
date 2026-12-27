# CONTRACT: single source of truth
If a prompt and this file disagree, this file wins. Do not change anything marked FROZEN.

## 1. Product
Premium artificial jewellery store for Pakistan. Heritage + luxury, mobile first. Cash on delivery, orders saved in Supabase, optional WhatsApp message after ordering. No customer accounts. Store name comes from `settings.store_name` (never hardcode one).
References for features only (never copy their text, photos, branding or brand names): tjwholesale.pk, luxoriastore.shop.

## 2. Stack (FROZEN)
Next.js 16 App Router, React 19, TypeScript strict, Tailwind v4, Supabase (@supabase/ssr), GSAP + ScrollTrigger (@gsap/react). No other packages unless listed with a reason in your NOTES file.

## 3. Design tokens (FROZEN, see app/globals.css)
| token | hex | use |
|---|---|---|
| ink | #0B231C | dark background, text on light |
| emerald | #14473A | raised dark surface, button on light |
| gold | #C6A15B | accent, CTA on dark. Never small text on ivory (low contrast) |
| champagne | #E9D8AE | headings on dark |
| ivory | #F7F2E7 | light background |
| ruby | #7A1F2B | sale and errors only |
No purple. No neon. No gradient text. Fonts: Bodoni Moda (display), Poppins (body).

## 4. Hero layout (client approved, keep it)
Top nav: wordmark left, links centre (New in, Jhumkas, Bridal), search/account/bag icons right (account icon opens /track). Left: small label "The Moonlight Edit", two-line serif headline "Made for / moonlight." (second line italic), one sentence, pill button "Shop the edit". Right: large pair of jhumkas over a split circle. Bottom: flowing silk ribbons. On phones: jhumkas on top, text below, button within thumb reach.
Signature: a vertical line through the circle; left of it the jewellery is gold, right of it silver. It follows finger/cursor (two aligned images + clip-path).

## 5. Motion
- Strong but purposeful: hero entrance, gold/silver line, scroll frame sequence (components/shared/FrameSequence.tsx), pinned collection reveal, add-to-bag fly, drawer and page transitions.
- Animate only transform, opacity, clip-path. No layout properties.
- Native scroll on phones: no scroll hijacking, no smooth-scroll library on touch.
- GSAP inside useGSAP with cleanup; `ScrollTrigger.config({ ignoreMobileResize: true })`; use svh not vh.
- At most one canvas/WebGL effect on screen. Respect prefers-reduced-motion everywhere.
- Targets: smooth on a mid-range Android, LCP under 2.5 s, no horizontal scroll at 360px.

## 6. Data (FROZEN: supabase/schema.sql)
- Types: lib/types.ts. Money is whole PKR, shown with pkr().
- Orders: ONLY `supabase.rpc("place_order", { p: { name, phone, city, address, notes, coupon, items: [{ variant_id, qty }] } })` -> { order_no, token, total }. Show its error message to the user.
- Success page: `rpc("get_order", { p_token })`. Tracking: `rpc("track_order", { p_order_no, p_phone })`.
- Coupon preview: `rpc("coupon_discount", { p_code, p_subtotal })` -> number or null.
- Delivery fee: 0 if free_delivery_over is set and subtotal - discount >= it, else delivery_fee.
- Every product has at least one variant ("Standard"). Effective price = sale_price ?? price.
- Never use the service_role key. Security is RLS; admin pages and actions also call requireAdmin().
- Order status: new > confirmed > packed > shipped > delivered; cancelled/returned are final and restock automatically.

## 7. Shared code (FROZEN)
lib/**, components/shared/FrameSequence.tsx, app/globals.css, package.json, config files. ProductCard.tsx is owned by W2 (props frozen).

## 8. Ownership (edit ONLY your own paths)
| Slot | Owns |
|---|---|
| W1 | app/layout.tsx, app/(store)/layout.tsx, app/(store)/page.tsx, components/store/shell/**, components/store/home/**, public/hero/** |
| W2 | app/(store)/{shop,category,search}/**, components/store/catalog/**, components/shared/ProductCard.tsx |
| W3 | app/(store)/{product,wishlist}/**, components/store/product/** |
| W4 | app/(store)/{cart,checkout,order,track,pages,contact}/**, components/store/checkout/** |
| A1 | proxy.ts, app/admin/layout.tsx, app/admin/login/**, app/admin/(panel)/{layout.tsx,page.tsx,settings,content}, components/admin/shell/** |
| A2 | app/admin/(panel)/{products,categories,inventory}/**, components/admin/catalog/** |
| A3 | app/admin/(panel)/{orders,coupons,reviews,customers}/**, components/admin/orders/** |

Routes: / /shop /category/[slug] /search?q= /product/[slug] /wishlist /cart /checkout /order/[token] /track /pages/[slug] /contact /admin /admin/login /admin/{products,categories,inventory,orders,coupons,reviews,customers,content,settings}

## 9. Quality bar
Real loading, empty and error states. Forms have labels and validation. Keyboard accessible. No lorem ipsum, fake reviews, fake countdowns or invented claims (warranty, open parcel etc. only via editable content). `npm run typecheck` and `npm run build` must pass.

## 10. Delivery
One zip named after your slot (e.g. W2.zip), containing ONLY your owned files with repo-relative paths, plus NOTES-<slot>.md: what works, what is unfinished, extra packages, how you tested.
