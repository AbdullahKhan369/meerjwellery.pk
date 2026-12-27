import Link from "next/link";
import { notFound } from "next/navigation";
import ActionForm from "@/components/admin/shell/ActionForm";
import { requireAdmin } from "@/lib/admin/auth";
import { savePage } from "../../actions";

export default async function EditPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("pages").select("slug, title, body").eq("slug", slug).maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) notFound();

  return (
    <>
      <Link href="/admin/content" className="inline-flex min-h-11 items-center text-sm underline">Back to content</Link>
      <h1 className="mb-4 text-3xl">Edit {data.title}</h1>
      <div className="card">
        <ActionForm key={data.slug} action={savePage.bind(null, data.slug)} submitLabel="Save page" warnUnsaved>
          <label className="block text-sm font-medium">Title
            <input className="input mt-1 font-normal" name="title" defaultValue={data.title} required maxLength={100} />
          </label>
          <label className="block text-sm font-medium">Page text
            <textarea className="input mt-1 py-2 font-normal leading-relaxed" name="body" rows={18} maxLength={20000} defaultValue={data.body} />
            <span className="mt-1 block text-xs font-normal text-ink/70">Plain text. Leave an empty line between paragraphs.</span>
          </label>
        </ActionForm>
        <Link href={`/pages/${data.slug}`} target="_blank" className="mt-3 inline-flex min-h-11 items-center text-sm underline">View on store</Link>
      </div>
    </>
  );
}
