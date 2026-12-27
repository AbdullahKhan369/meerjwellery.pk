# W2: shop, category, search, product card

## Works
- /shop and /category/[slug] (all descendant categories), server rendered; filters and sort in the URL; load more (?show=).
- Mobile filter bottom sheet with live count and Clear; inline filters on desktop.
- /search?q= with 250 ms debounce, empty state with category links.
- ProductCard: 4:5, hover image, ruby sale %, sold out, wishlist heart outside the link, glare, one-time stagger.
- Per-category metadata and canonical URLs; search is noindex.

## Limits
- Price filter/sort and search run in the app over all active products (read in batches), because effective price has no column and the schema is frozen. Fine for a few hundred products; a generated column would be needed well beyond that.
- ProductCard uses next/image, so image URLs must be on *.supabase.co.

## Extra packages
None.

## Testing
typecheck and build pass (Google Fonts blocked in sandbox: layout.tsx stubbed for the build, then restored).
Server-rendered pages checked with curl against a fake local API. NOT tested: real Supabase, browser/phone interaction (sheet, hover, animations), real images.
The optional GitHub design skills were not read.
- Unknown category shows the not-found page but with HTTP 200, because loading.tsx starts streaming first.
