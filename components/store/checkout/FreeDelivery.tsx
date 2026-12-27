import { pkr } from "@/lib/money";

export default function FreeDelivery({ subtotal, freeOver, fee }: { subtotal: number; freeOver: number | null; fee: number }) {
  if (freeOver == null || freeOver <= 0 || fee <= 0) return null;
  const left = Math.max(0, freeOver - subtotal);
  return (
    <div>
      <p className="text-sm" aria-live="polite">
        {left ? <>Add <strong className="font-semibold">{pkr(left)}</strong> more for free delivery</> : "Your order has free delivery"}
      </p>
      <div role="progressbar" aria-label="Progress to free delivery" aria-valuemin={0} aria-valuemax={freeOver}
        aria-valuenow={Math.min(subtotal, freeOver)} className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink/10">
        <div className="h-full origin-left bg-gold transition-transform duration-300 ease-out"
          style={{ transform: `scaleX(${Math.min(1, subtotal / freeOver)})` }} />
      </div>
    </div>
  );
}
