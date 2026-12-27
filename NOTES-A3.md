# A3: orders, coupons, reviews, customers

## ⚠ Read first: A1, A2 and whoever merges
On Next 16.2.6 + React 19.2.6, **a Suspense boundary (`loading.tsx` or `<Suspense>`) above a page with server actions left buttons stuck on "Saving…"**. The database updated, the screen did not.
Measured on the order page in headless Chromium against a local test backend: 7 of 8 runs hung with `loading.tsx`, 6 of 8 with an in-page `<Suspense>`, 0 of 8 with neither.

- **A1: do not add `loading.tsx` or `<Suspense>` in `app/admin/layout.tsx` or around `(panel)` children.** It would reach every admin screen.
- A2: check your product/category/inventory screens (save twice in a row without reloading).
- In A3, `loading.tsx` exists only where there are no actions (orders list in `orders/(list)/`, customers). Elsewhere links show a small spinner (`Pending.tsx`).
- The exact cause inside Next/React is not identified. Re-check after merging.

## What works
- Orders: status tabs with counts, search (number / phone incl. +92 / name), date filter (Pakistan time), 25 per page, CSV of the current filter (formula cells escaped, phone written 0300-1234567 so spreadsheets keep the 0).
- Order detail: items, totals, customer edit, admin note, valid next statuses only, confirm dialog for cancel/return, call, WhatsApp with prefilled message, earlier orders and returns from that number, packing slip print.
- A status change from a stale tab is rejected.
- Coupons: create, edit, on/off, delete, usage, dates (last day included).
- Reviews: waiting/approved, approve, unapprove, delete.
- Customers: grouped by phone, search, sort, repeat-returner filter.
- Every page, action and the export call requireAdmin().

## Decisions you may want to change
- Cancel is allowed up to "packed"; after "shipped" only delivered/returned; "delivered" can be returned.
- Customer "Spent" counts delivered orders only. Repeat returner = 2 or more returns (`REPEAT_RETURNS`).
- A coupon code cannot be renamed. Deleting a coupon removes the code from old orders (database rule); the dialog says so.

## Limits
- Customers are grouped in app memory from all orders (schema has no view). Fine for a few thousand orders; beyond that add a SQL view.
- CSV loads all matching orders into memory, same scale limit.

## Extra packages
None.

## How I tested
- `npm run typecheck`: passes.
- `npm run build`: passes with fonts stubbed (Google Fonts is blocked in the sandbox). `app/layout.tsx` was restored; the build with real fonts was not run.
- Local Postgres 16 running `supabase/schema.sql` + PostgREST 13, with a stand-in for Supabase auth, driven by Playwright at 360px: search cases, CSV output, status changes and restock, edits, notes, coupon and review actions, customers, signed-out redirect.

## Not tested
- A real Supabase project (auth, session refresh, A1's `proxy.ts`).
- Inside A1's admin layout (these screens have no outer padding of their own).
- A physical printer, WhatsApp on a phone, opening the CSV in Excel.
