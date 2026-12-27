# A1: admin shell, login, dashboard, settings, content

## What works
- `proxy.ts`: refreshes the Supabase session on /admin and sends signed-out page loads to /admin/login.
- Email + password login, logout, "Not an admin" screen with sign out. No signup.
- Sidebar (desktop) and drawer (phone) linking every admin route. Panel layout calls `requireAdmin()`.
- Dashboard: today (Pakistan time) and last 30 days, orders to confirm, low stock (<=3), pending reviews.
- Settings: all columns, validated on the server. WhatsApp 03… is saved as 92….
- Banners: add, edit, upload (desktop and phone image), reorder, show/hide, delete (unused files are removed).
- Pages: edit title and text of existing pages.

## Choices to check
- "Orders placed" counts every order. Revenue is `total` (includes delivery) without cancelled/returned.
- Dashboard links go to the list pages; it assumes no filter query from A3/A2.

## For other slots
- W4: `pages.body` is plain text. Render it with `whitespace-pre-line`.
- W1: banners have `image_url`, `mobile_image_url`, `link`, `sort_order`; order by `sort_order, id`.
- A2, A3: calling `revalidatePath()` in a server action left the pending state stuck in about 15-20% of
  saves in my test setup. I use `router.refresh()` on the client instead. Cause not confirmed (routes of
  other slots were 404 in my setup). Please stress-test saves if you use `revalidatePath`.
- `ActionForm` (components/admin/shell) keeps typed values after errors, if you want to reuse it.

## How I tested
- `npm run typecheck` passes.
- `npm run build` passed with fonts stubbed (Google Fonts is blocked here). `app/layout.tsx` is restored
  and not in the zip. The unstubbed build was not verified.
- Playwright at 1280px and 360px against a small mock of Supabase auth/REST: guard, wrong password,
  not-admin, login, logout, page save, settings validation and save, banner show/hide, drawer, no
  horizontal scroll on settings and content pages. Save stress test: 0 stuck in 36 page saves.

## Not tested / unfinished
- Nothing ran against a real Supabase project: RLS, real queries, session refresh after expiry,
  banner upload, add, edit, reorder and delete still need a live check.
- Creating or deleting pages is not included (the five pages are seeded by schema.sql).
- Extra packages: none.
