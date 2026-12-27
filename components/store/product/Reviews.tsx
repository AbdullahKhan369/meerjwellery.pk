import { average, type Review } from "./data";
import ReviewForm from "./ReviewForm";
import Stars from "./Stars";

const date = new Intl.DateTimeFormat("en-PK", { dateStyle: "medium", timeZone: "Asia/Karachi" });

function Item({ r }: { r: Review }) {
  return (
    <li className="border-t border-ink/15 py-4">
      <Stars value={r.rating} />
      <p className="mt-1 text-sm break-words"><span className="font-medium">{r.name}</span>, {date.format(new Date(r.created_at))}</p>
      {r.body && <p className="mt-2 leading-7 break-words whitespace-pre-line">{r.body}</p>}
    </li>
  );
}

export default function Reviews({ productId, reviews }: { productId: string; reviews: Review[] | null }) {
  return (
    <section id="reviews" aria-labelledby="reviews-title" className="mt-16 scroll-mt-24">
      <h2 id="reviews-title" className="text-2xl md:text-3xl">Reviews</h2>
      <div className="mt-4 grid gap-10 md:grid-cols-2">
        <div>
          {reviews === null ? (
            <p role="alert">Reviews couldn’t load. Refresh the page to try again.</p>
          ) : reviews.length === 0 ? (
            <p>No reviews yet. If you own this piece, you can write the first one.</p>
          ) : (
            <>
              <p className="mb-4"><Stars value={average(reviews)} /> {average(reviews).toFixed(1)} from {reviews.length} {reviews.length === 1 ? "review" : "reviews"}</p>
              <ul>{reviews.slice(0, 5).map(r => <Item key={r.id} r={r} />)}</ul>
              {reviews.length > 5 && (
                <details>
                  <summary className="min-h-11 cursor-pointer py-2 underline">Show {reviews.length - 5} more</summary>
                  <ul>{reviews.slice(5).map(r => <Item key={r.id} r={r} />)}</ul>
                </details>
              )}
            </>
          )}
        </div>
        <ReviewForm productId={productId} />
      </div>
    </section>
  );
}
