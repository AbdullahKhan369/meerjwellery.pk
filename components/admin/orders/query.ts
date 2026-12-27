import type { createClient } from "@/lib/supabase/server";
import type { OrderStatus } from "@/lib/types";
import { dayStart, likeTerm, nextDayStart, normalizePhone, one, validDay } from "./format";
import { isStatus } from "./status";

type Client = Awaited<ReturnType<typeof createClient>>;
export type OrderFilters = { status: OrderStatus | ""; q: string; from: string; to: string };

export function parseFilters(p: Record<string, string | string[] | undefined>): OrderFilters {
  const status = one(p.status);
  return { status: isStatus(status) ? status : "", q: one(p.q).trim().slice(0, 80), from: validDay(one(p.from)), to: validDay(one(p.to)) };
}

/** One query builder for the list, the tab counts and the CSV, so they always agree. */
export function ordersQuery(db: Client, f: OrderFilters, columns: string, opts?: { count?: "exact"; head?: boolean }) {
  let query = db.from("orders").select(columns, opts);
  if (f.status) query = query.eq("status", f.status);
  if (f.from) query = query.gte("created_at", dayStart(f.from));
  if (f.to) query = query.lt("created_at", nextDayStart(f.to));
  if (f.q) {
    const compact = normalizePhone(f.q.replace(/^#/, ""));
    if (/^\d+$/.test(compact)) {
      // Digits only, so safe to place inside an or() filter.
      const byPhone = `phone.like.*${compact.slice(0, 15)}*`;
      query = query.or(/^[1-9]\d{0,14}$/.test(compact) ? `order_no.eq.${compact},${byPhone}` : byPhone);
    } else {
      query = query.ilike("customer_name", likeTerm(f.q));
    }
  }
  return query;
}
