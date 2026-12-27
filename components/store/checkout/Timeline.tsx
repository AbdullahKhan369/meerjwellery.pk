import type { OrderStatus } from "@/lib/types";

const STEPS: [OrderStatus, string, string][] = [
  ["new", "Order placed", "We have your order."],
  ["confirmed", "Confirmed", "Your order is confirmed."],
  ["packed", "Packed", "Your parcel is packed."],
  ["shipped", "Shipped", "Your parcel is on its way."],
  ["delivered", "Delivered", "Your parcel was delivered."],
];

export default function Timeline({ status }: { status: OrderStatus }) {
  if (status === "cancelled" || status === "returned") {
    return (
      <p className="rounded-lg border border-ruby/40 p-4 text-ruby">
        This order was {status}. Contact us if this looks wrong.
      </p>
    );
  }
  const at = STEPS.findIndex(s => s[0] === status);
  return (
    <ol>
      {STEPS.map(([key, label, note], i) => {
        const reached = i <= at, last = i === STEPS.length - 1;
        return (
          <li key={key} aria-current={i === at ? "step" : undefined} className="relative flex gap-4 pb-6 last:pb-0">
            {!last && <span aria-hidden className={`absolute top-5 bottom-0 left-[9px] w-0.5 ${i < at ? "bg-gold" : "bg-ink/15"}`} />}
            <span aria-hidden className={`mt-0.5 size-5 shrink-0 rounded-full border-2 ${reached ? "border-gold bg-gold" : "border-ink/25"}`} />
            <div>
              <p className={reached ? "font-medium" : "opacity-60"}>
                {label}<span className="sr-only">{i < at ? " (done)" : i === at ? " (current)" : " (not yet)"}</span>
              </p>
              {i === at && <p className="text-sm opacity-80">{note}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
