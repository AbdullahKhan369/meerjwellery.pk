import { EmptyState, Shell } from "@/components/store/checkout/ui";

export default function PageNotFound() {
  return (
    <Shell narrow>
      <EmptyState title="Page not found" text="This page may have moved or been removed." href="/" action="Go to the home page" />
    </Shell>
  );
}
