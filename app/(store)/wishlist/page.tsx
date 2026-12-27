import type { Metadata } from "next";
import WishlistView from "@/components/store/product/WishlistView";

export const metadata: Metadata = { title: "Wishlist", robots: { index: false } };

export default function WishlistPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-3xl md:text-4xl">Your wishlist</h1>
      <p className="mt-2 text-sm">Saved on this device.</p>
      <WishlistView />
    </div>
  );
}
