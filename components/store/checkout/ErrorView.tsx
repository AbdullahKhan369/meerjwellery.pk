"use client";
import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Shell } from "./ui";

/** Shared body for every W4 error.tsx. Refetches the server data, then clears the boundary. */
export default function ErrorView({ reset }: { error: Error; reset: () => void }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <Shell narrow>
      <div role="alert" className="py-16 text-center">
        <h1 className="text-3xl">This page didn&rsquo;t load</h1>
        <p className="mx-auto mt-3 max-w-sm opacity-80">Check your connection and try again. Your bag is saved on this device.</p>
        <button type="button" className="btn-dark mt-8" disabled={pending}
          onClick={() => start(() => { router.refresh(); reset(); })}>
          {pending ? "Trying again" : "Try again"}
        </button>
      </div>
    </Shell>
  );
}
