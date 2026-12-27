import { pkr } from "@/lib/money";
import type { OrderView } from "./data";

export default function OrderItems({ items }: { items: OrderView["items"] }) {
  return (
    <ul className="divide-y divide-ink/10">
      {(items ?? []).map((i, n) => (
        <li key={n} className="flex justify-between gap-4 py-3">
          <div className="min-w-0">
            <p className="break-words">{i.name}</p>
            <p className="text-sm opacity-70">{i.variant !== "Standard" && `${i.variant}, `}Qty {i.qty}</p>
          </div>
          <p className="shrink-0 tabular-nums">{pkr(i.unit_price * i.qty)}</p>
        </li>
      ))}
    </ul>
  );
}
