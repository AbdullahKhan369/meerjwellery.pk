import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import BannerCard from "./BannerCard";
import BannerForm, { type Banner } from "./BannerForm";

export default async function ContentPage() {
  const { supabase } = await requireAdmin();
  const [banners, pages] = await Promise.all([
    supabase.from("banners").select("*").order("sort_order").order("id"),
    supabase.from("pages").select("slug, title, body").order("title"),
  ]);
  if (banners.error || pages.error) throw new Error((banners.error ?? pages.error)!.message);
  const list = banners.data as Banner[];

  return (
    <div className="space-y-8">
      <h1 className="text-3xl">Content</h1>

      <section className="space-y-3">
        <h2 className="text-2xl">Banners</h2>
        {list.length === 0 ? <p className="card text-sm">No banners yet. Add the first one below.</p> : (
          <ul className="space-y-3">
            {list.map((b, i) => <BannerCard key={b.id} banner={b} first={i === 0} last={i === list.length - 1} />)}
          </ul>
        )}
        <details className="card">
          <summary className="min-h-11 cursor-pointer py-2 font-medium">Add a banner</summary>
          <div className="mt-3 max-w-xl"><BannerForm /></div>
        </details>
      </section>

      <section className="space-y-3">
        <h2 className="text-2xl">Pages</h2>
        <ul className="card divide-y divide-ink/10 !py-0">
          {pages.data!.map(p => (
            <li key={p.slug}>
              <Link href={`/admin/content/pages/${p.slug}`} className="flex min-h-14 items-center justify-between gap-3">
                <span>{p.title}</span>
                <span className="text-sm text-ink/70">{p.body.trim() ? "Edit" : "Empty, write it"}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
