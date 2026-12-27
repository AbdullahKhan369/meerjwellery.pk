import { getSettings } from "@/components/store/checkout/data";
import { socialLink, whatsappLink } from "@/components/store/checkout/format";
import { EmptyState, PageTitle, Shell } from "@/components/store/checkout/ui";

export const metadata = { title: "Contact us" };

export default async function ContactPage() {
  const s = await getSettings();
  const wa = whatsappLink(s.whatsapp, `Hello ${s.store_name}, I have a question.`);
  const channels = [
    { label: "WhatsApp", action: "Message us", href: wa },
    { label: "Instagram", action: "Visit our Instagram", href: socialLink(s.instagram, "instagram.com") },
    { label: "Facebook", action: "Visit our Facebook", href: socialLink(s.facebook, "facebook.com") },
  ].filter((c): c is { label: string; action: string; href: string } => !!c.href);

  return (
    <Shell narrow>
      <PageTitle>Contact us</PageTitle>
      {channels.length ? (
        <>
          <p className="mt-3 opacity-80">Questions about a piece or an order? Include your order number if you have one.</p>
          <ul className="mt-8 divide-y divide-ink/15 border-y border-ink/15">
            {channels.map(c => (
              <li key={c.label}>
                <a href={c.href} target="_blank" rel="noopener noreferrer" className="flex min-h-20 items-center justify-between gap-4 py-4">
                  <span className="font-display text-2xl">{c.label}</span>
                  <span className="text-sm underline underline-offset-4">{c.action}</span>
                </a>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <EmptyState title="Contact details coming soon" text="You can still check on an order with your order number and phone."
          href="/track" action="Track an order" />
      )}
    </Shell>
  );
}
