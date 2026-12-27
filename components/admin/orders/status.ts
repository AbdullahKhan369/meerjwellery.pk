import type { OrderStatus } from "@/lib/types";

export const STATUSES: OrderStatus[] = ["new", "confirmed", "packed", "shipped", "delivered", "cancelled", "returned"];
export const STATUS_LABEL: Record<OrderStatus, string> = {
  new: "New", confirmed: "Confirmed", packed: "Packed", shipped: "Shipped", delivered: "Delivered", cancelled: "Cancelled", returned: "Returned",
};
/** Cancel is for parcels that have not left; return is for parcels that have. */
export const NEXT: Record<OrderStatus, OrderStatus[]> = {
  new: ["confirmed", "cancelled"],
  confirmed: ["packed", "cancelled"],
  packed: ["shipped", "cancelled"],
  shipped: ["delivered", "returned"],
  delivered: ["returned"],
  cancelled: [],
  returned: [],
};
export const ACTION_LABEL: Record<OrderStatus, string> = {
  new: "Mark new", confirmed: "Confirm order", packed: "Mark packed", shipped: "Mark shipped",
  delivered: "Mark delivered", cancelled: "Cancel order", returned: "Mark returned",
};
export const isStatus = (v: string): v is OrderStatus => (STATUSES as string[]).includes(v);
export const isFinal = (s: OrderStatus) => s === "cancelled" || s === "returned";
