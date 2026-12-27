import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { PageTitle, Shell } from "@/components/store/checkout/ui";
import { createClient } from "@/lib/supabase/server";

type Props = { params: Promise<{ slug: string }> };

const getPage = cache(async (slug: string) => {
  const supabase = await createClient();
  const { data, error } = await supabase.from("pages").select("title, body").eq("slug", slug).maybeSingle();
  if (error) throw new Error(`Could not load the page: ${error.message}`);
  return data as { title: string; body: string } | null;
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await getPage((await params).slug);
  return page ? { title: page.title } : {};
}

export default async function ContentPage({ params }: Props) {
  const page = await getPage((await params).slug);
  if (!page) notFound();

  // Plain text only: React escapes it, so any HTML typed in the admin shows as text.
  const paragraphs = page.body.replace(/\r\n?/g, "\n").split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);

  return (
    <Shell narrow>
      <PageTitle>{page.title}</PageTitle>
      <div className="mt-8 max-w-[68ch] space-y-5 leading-relaxed break-words">
        {paragraphs.length
          ? paragraphs.map((p, i) => <p key={i} className="whitespace-pre-line">{p}</p>)
          : <p>We haven&rsquo;t added this information yet. <Link href="/contact" className="underline">Ask us directly</Link>.</p>}
      </div>
    </Shell>
  );
}
