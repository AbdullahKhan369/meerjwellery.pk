import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import ActionButton from "@/components/admin/orders/ActionButton";
import Empty from "@/components/admin/orders/Empty";
import Pagination from "@/components/admin/orders/Pagination";
import Tabs from "@/components/admin/orders/Tabs";
import { fmtDate, one, pageNo, qs } from "@/components/admin/orders/format";
import { deleteReview, setApproved } from "./actions";

export const metadata = { title: "Reviews" };
const SIZE = 20;
const PATH = "/admin/reviews";
type Review = { id: string; name: string; rating: number; body: string; is_approved: boolean; created_at: string; products: { name: string; slug: string; status: string } | null };

export default async function ReviewsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { supabase } = await requireAdmin();
  const sp = await searchParams;
  const approved = one(sp.view) === "approved";
  const view = approved ? "approved" : "";
  const count = (v: boolean) => supabase.from("reviews").select("id", { count: "exact", head: true }).eq("is_approved", v);

  const [pending, live] = await Promise.all([count(false), count(true)]);
  if (pending.error || live.error) throw new Error((pending.error ?? live.error)!.message);
  const total = (approved ? live.count : pending.count) ?? 0;
  const page = Math.min(pageNo(sp.page), Math.max(1, Math.ceil(total / SIZE)));

  const list = await supabase.from("reviews").select("*, products(name, slug, status)").eq("is_approved", approved)
    .order("created_at", { ascending: false }).order("id").range((page - 1) * SIZE, page * SIZE - 1);
  if (list.error) throw new Error(list.error.message);
  const reviews = (list.data ?? []) as unknown as Review[];

  return (
    <div className="space-y-5">
      <h1 className="text-3xl">Reviews</h1>
      <Tabs label="Review status" tabs={[
        { label: "Waiting", href: PATH, active: !approved, count: pending.count ?? 0 },
        { label: "Approved", href: `${PATH}?view=approved`, active: approved, count: live.count ?? 0 },
      ]} />
      {reviews.length === 0 ? (
        <Empty title={approved ? "No approved reviews." : "Nothing waiting for approval."}>
          {approved ? "Reviews you approve show on their product page." : "New customer reviews will appear here."}
        </Empty>
      ) : (
        <ul className="space-y-3">
          {reviews.map(r => (
            <li key={r.id} className="card">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-medium">
                  <span role="img" aria-label={`${r.rating} out of 5 stars`} className="mr-2 text-emerald">{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</span>
                  {r.name}
                </p>
                <p className="text-sm text-ink/70">{fmtDate(r.created_at)}</p>
              </div>
              <p className="mt-1 text-sm">
                {r.products?.status === "active"
                  ? <Link prefetch={false} className="underline underline-offset-4" href={`/product/${r.products.slug}`}>{r.products.name}</Link>
                  : r.products?.name}
              </p>
              <p className="mt-2 whitespace-pre-line break-words">{r.body || <span className="text-ink/60">Rating only, no text.</span>}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <ActionButton key={String(r.is_approved)} label={r.is_approved ? "Unapprove" : "Approve"} context={`review by ${r.name}`}
                  className={r.is_approved ? "btn-line" : "btn-dark"} action={setApproved.bind(null, r.id, !r.is_approved)} />
                <ActionButton label="Delete" context={`review by ${r.name}`} className="btn text-ruby" action={deleteReview.bind(null, r.id)}
                  confirm={{ title: "Delete this review?", body: "It is removed for good and cannot be brought back.", yes: "Delete review" }} />
              </div>
            </li>
          ))}
        </ul>
      )}
      <Pagination page={page} total={total} size={SIZE} path={PATH} params={{ view }} />
    </div>
  );
}
