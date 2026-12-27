import type { OrderStatus } from "@/lib/types";
import { STATUS_LABEL } from "./status";

const TONE: Record<OrderStatus, string> = {
  new: "bg-champagne text-ink",
  confirmed: "bg-emerald/15 text-ink",
  packed: "bg-emerald/15 text-ink",
  shipped: "border border-emerald text-emerald",
  delivered: "bg-emerald text-ivory",
  cancelled: "bg-ruby/10 text-ruby",
  returned: "bg-ruby text-ivory",
};
export default function StatusBadge({ status }: { status: OrderStatus }) {
  return <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${TONE[status]}`}>{STATUS_LABEL[status]}</span>;
}
