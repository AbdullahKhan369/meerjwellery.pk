"use client";
import { useRouter } from "next/navigation";
import { startTransition } from "react";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  const router = useRouter();
  return (
    <div role="alert" className="mx-auto max-w-md px-4 py-20 text-center">
      <h1 className="text-2xl">This product didn’t load</h1>
      <p className="mt-3">Check your connection and try again.</p>
      <button type="button" className="btn-dark mt-6" onClick={() => startTransition(() => { router.refresh(); reset(); })}>Try again</button>
    </div>
  );
}
