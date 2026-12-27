import { pkr } from "@/lib/money";

/** The bill. Inherits its text colour, so it works on ink and on ivory. */
export default function Totals({ subtotal, discount, fee, total, code }:
  { subtotal: number; discount: number; fee: number; total: number; code?: string | null }) {
  const row = "flex justify-between gap-4";
  return (
    <dl className="space-y-2 tabular-nums">
      <div className={row}><dt>Subtotal</dt><dd>{pkr(subtotal)}</dd></div>
      {discount > 0 && <div className={row}><dt>Discount{code ? ` (${code})` : ""}</dt><dd>&minus; {pkr(discount)}</dd></div>}
      <div className={row}><dt>Delivery</dt><dd>{fee ? pkr(fee) : "Free"}</dd></div>
      <div className={`${row} border-t border-current/25 pt-3 text-lg font-semibold`}><dt>Total</dt><dd>{pkr(total)}</dd></div>
    </dl>
  );
}
