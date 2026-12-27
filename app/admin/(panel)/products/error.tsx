"use client";
import { LoadError } from "@/components/admin/catalog/ui";
export default function Error({ reset }: { error: globalThis.Error; reset: () => void }) {
  return <LoadError reset={reset} />;
}
