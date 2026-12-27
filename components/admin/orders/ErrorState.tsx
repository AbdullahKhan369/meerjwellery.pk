"use client";
import { startTransition } from "react";
import { useRouter } from "next/navigation";

export default function ErrorState({ reset }: { error: Error; reset: () => void }) {
  const router = useRouter();
  return (
    <div role="alert" className="card py-10 text-center">
      <p className="font-medium text-ruby">This page could not load.</p>
      <p className="mt-2 text-sm">Check your internet connection, then try again.</p>
      <button type="button" className="btn-dark mt-4" onClick={() => startTransition(() => { router.refresh(); reset(); })}>Try again</button>
    </div>
  );
}
