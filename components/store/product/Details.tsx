import Link from "next/link";
import { pkr } from "@/lib/money";
import type { Settings } from "@/lib/types";
import type { InfoPage } from "./data";

function Section({ title, open, children }: { title: string; open?: boolean; children: React.ReactNode }) {
  return (
    <details open={open} className="group border-b border-ink/15">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between font-medium [&::-webkit-details-marker]:hidden">
        {title}<span aria-hidden="true" className="text-xl transition-transform group-open:rotate-45">+</span>
      </summary>
      <div className="pb-4 text-sm leading-7 whitespace-pre-line break-words">{children}</div>
    </details>
  );
}

/** Page bodies are admin-written plain text; they are never rendered as HTML. */
export default function Details({ description, pages, settings }: { description: string; pages: InfoPage[]; settings: Settings | null }) {
  const page = (slug: string) => pages.find(x => x.slug === slug && x.body.trim());
  const size = page("size-guide"), shipping = page("shipping");
  const delivery = settings && [
    settings.delivery_fee === 0 ? "Free delivery." : `Delivery: ${pkr(settings.delivery_fee)}.`,
    settings.delivery_fee > 0 && settings.free_delivery_over !== null ? `Free on orders of ${pkr(settings.free_delivery_over)} or more.` : "",
    "Cash on delivery.",
  ].filter(Boolean).join(" ");
  return (
    <div className="mt-8 border-t border-ink/15">
      {description.trim() && <Section title="Details" open>{description}</Section>}
      {size && <Section title={size.title}>{size.body}</Section>}
      {(shipping || delivery) && (
        <Section title={shipping?.title ?? "Shipping"}>
          {delivery && <p>{delivery}</p>}
          {shipping && <p className="mt-2">{shipping.body}</p>}
          {shipping && <Link href="/pages/shipping" className="mt-2 inline-block underline">Open shipping page</Link>}
        </Section>
      )}
    </div>
  );
}
