import { cache } from "react";
import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import type { Category, Settings } from "@/lib/types";

type Db = Awaited<ReturnType<typeof createClient>>;
export type Result<T> = { data: T | null; failed: boolean };

/** Runs a read and never throws: a database outage must not take the whole page down. */
export async function query<T>(run: (db: Db) => PromiseLike<{ data: unknown; error: unknown }>): Promise<Result<T>> {
  // Outside the try on purpose: Next uses this call to mark the route as dynamic.
  await cookies();
  try {
    const { data, error } = await run(await createClient());
    if (error) {
      console.error(error);
      return { data: null, failed: true };
    }
    return { data: data as T, failed: false };
  } catch (error) {
    console.error(error);
    return { data: null, failed: true };
  }
}

export const getSettings = cache(async () =>
  (await query<Settings>(db => db.from("settings").select("*").eq("id", 1).maybeSingle())).data);

export const getCategories = cache(() =>
  query<Category[]>(db => db.from("categories").select("*").eq("is_active", true).order("sort_order").order("name")));
