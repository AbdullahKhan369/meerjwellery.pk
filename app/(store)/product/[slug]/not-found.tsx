import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md px-4 py-20 text-center">
      <h1 className="text-2xl">This piece isn’t available</h1>
      <p className="mt-3">It may have been removed, or the link is mistyped.</p>
      <Link href="/shop" className="btn-dark mt-6">Browse the shop</Link>
    </div>
  );
}
