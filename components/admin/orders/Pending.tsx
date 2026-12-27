"use client";
import { useLinkStatus } from "next/link";

/**
 * Put inside a <Link> to show that it is loading.
 * Used instead of loading.tsx on screens with server actions: on Next 16.2.6 / React 19.2.6,
 * a Suspense boundary above such a screen left actions stuck on "Saving…" (see NOTES-A3.md).
 */
export default function Pending() {
  const { pending } = useLinkStatus();
  return pending ? <span role="status" aria-label="Loading" className="ml-2 inline-block size-3 animate-spin rounded-full border-2 border-current border-t-transparent align-middle" /> : null;
}
