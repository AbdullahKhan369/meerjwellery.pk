import type { OrderStatus } from "@/lib/types";

export type CustomerOrder = { phone: string; customer_name: string; city: string; total: number; status: OrderStatus; created_at: string };
export type Customer = { phone: string; name: string; city: string; orders: number; spent: number; returns: number; cancelled: number; last: string };
export const REPEAT_RETURNS = 2;

/** Orders must be newest first: the first one seen supplies the current name and city. */
export function groupCustomers(rows: CustomerOrder[]): Customer[] {
  const map = new Map<string, Customer>();
  for (const o of rows) {
    let c = map.get(o.phone);
    if (!c) map.set(o.phone, (c = { phone: o.phone, name: o.customer_name, city: o.city, orders: 0, spent: 0, returns: 0, cancelled: 0, last: o.created_at }));
    c.orders += 1;
    if (o.status === "delivered") c.spent += o.total; // cash on delivery: money arrives on delivery
    if (o.status === "returned") c.returns += 1;
    if (o.status === "cancelled") c.cancelled += 1;
  }
  return [...map.values()];
}
