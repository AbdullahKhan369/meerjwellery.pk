"use client";
import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";

export default function ReviewForm({ productId }: { productId: string }) {
  const [name, setName] = useState("");
  const [rating, setRating] = useState(0);
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (name.trim().length < 2) return setError("Enter your name (at least 2 characters).");
    if (rating < 1) return setError("Choose a star rating.");
    setError(""); setBusy(true);
    try {
      // No .select(): visitors cannot read a review until it is approved.
      const { error } = await createClient().from("reviews")
        .insert({ product_id: productId, name: name.trim(), rating, body: body.trim() });
      if (error) throw error;
      setSent(true);
    } catch {
      setError("Your review wasn’t sent. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  if (sent) return <p role="status" className="card self-start">Thank you. Your review will appear after it is approved.</p>;

  return (
    <form onSubmit={submit} noValidate className="card grid gap-4 self-start">
      <h3 className="text-xl">Write a review</h3>
      <label className="grid gap-1 text-sm">Your name
        <input className="input" value={name} onChange={e => setName(e.target.value)} maxLength={60} autoComplete="name" required />
      </label>
      <fieldset>
        <legend className="text-sm">Rating</legend>
        <div className="flex">
          {[1, 2, 3, 4, 5].map(n => (
            <label key={n} className="cursor-pointer">
              <input type="radio" name="rating" className="peer sr-only" checked={rating === n} onChange={() => setRating(n)} />
              <span aria-hidden="true" className={`flex size-11 items-center justify-center rounded-md text-2xl peer-focus-visible:outline-2 peer-focus-visible:outline-gold ${n <= rating ? "text-emerald" : "text-ink/25"}`}>★</span>
              <span className="sr-only">{n} {n === 1 ? "star" : "stars"}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <label className="grid gap-1 text-sm">Review (optional)
        <textarea className="input py-2" rows={4} value={body} onChange={e => setBody(e.target.value)} maxLength={1000} />
      </label>
      {error && <p role="alert" className="text-sm text-ruby">{error}</p>}
      <button className="btn-dark" disabled={busy}>{busy ? "Sending…" : "Send review"}</button>
      <p className="text-xs">Reviews appear after they are approved.</p>
    </form>
  );
}
