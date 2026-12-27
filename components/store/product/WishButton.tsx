"use client";
import { toggleWishlist, useWishlist } from "@/lib/wishlist";

export default function WishButton({ productId }: { productId: string }) {
  const saved = useWishlist().includes(productId);
  return (
    <button type="button" onClick={() => toggleWishlist(productId)} aria-pressed={saved} className="btn-line gap-2">
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5" fill={saved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.6">
        <path d="M12 20.3 4.6 13a4.8 4.8 0 0 1 6.8-6.8l.6.6.6-.6a4.8 4.8 0 0 1 6.8 6.8Z" />
      </svg>
      {saved ? "Saved to wishlist" : "Save to wishlist"}
    </button>
  );
}
