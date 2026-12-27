import { EmptyState, Shell } from "@/components/store/checkout/ui";

export default function OrderNotFound() {
  return (
    <Shell narrow>
      <EmptyState title="We can’t find that order" text="Check the link, or look it up with your order number and phone."
        href="/track" action="Track an order" />
    </Shell>
  );
}
