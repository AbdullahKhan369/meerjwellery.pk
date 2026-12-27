"use client";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import type { FormState } from "@/components/admin/shell/ActionForm";
import { uploadImage } from "@/lib/admin/upload";
import { createClient } from "@/lib/supabase/client";
import { saveBanner } from "./actions";

export type Banner = {
  id: string; title: string; subtitle: string | null; image_url: string; mobile_image_url: string | null;
  link: string | null; sort_order: number; is_active: boolean;
};

const TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];

async function discard(urls: string[]) {
  const paths = urls.map(u => u.split("/media/")[1]).filter(Boolean);
  if (paths.length) await createClient().storage.from("media").remove(paths);
}

export default function BannerForm({ banner }: { banner?: Banner }) {
  const [state, setState] = useState<FormState>({});
  const [busy, setBusy] = useState("");
  const [dropMobile, setDropMobile] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const router = useRouter();

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState({});
    const data = new FormData(e.currentTarget);
    const files = (["image", "mobile"] as const).map(k => {
      const f = data.get(k);
      data.delete(k);
      return f instanceof File && f.size > 0 ? f : null;
    });
    if (!banner && !files[0]) return setState({ error: "Choose a banner image." });
    if (files.some(f => f && (!TYPES.includes(f.type) || f.size > 5 * 1024 * 1024))) {
      return setState({ error: "Images must be JPG, PNG, WebP or AVIF, up to 5 MB." });
    }

    const uploaded: string[] = [];
    try {
      setBusy(files.some(Boolean) ? "Uploading…" : "Saving…");
      const send = async (file: File | null) => {
        if (!file) return null;
        const url = await uploadImage(file, "banners");
        uploaded.push(url);
        return url;
      };
      const image = await send(files[0]);
      const mobile = await send(files[1]);
      data.set("image_url", image ?? banner?.image_url ?? "");
      data.set("mobile_image_url", mobile ?? (dropMobile ? "" : banner?.mobile_image_url ?? ""));
      setBusy("Saving…");
      const result = await saveBanner(data);
      if (result.error) await discard(uploaded);
      else {
        router.refresh();
        setDropMobile(false);
        if (!banner) form.current?.reset();
        else form.current?.querySelectorAll<HTMLInputElement>("input[type=file]").forEach(i => (i.value = ""));
      }
      setState(result);
    } catch {
      // The save may have reached the server, so uploaded files are kept.
      setState({ error: "Could not upload or save. Check your connection, reload and try again." });
    } finally {
      setBusy("");
    }
  }

  const file = "input mt-1 py-2 text-sm";
  return (
    <form ref={form} onSubmit={submit} className="space-y-3 text-sm">
      {banner && <input type="hidden" name="id" value={banner.id} />}
      <label className="block">Title
        <input className="input mt-1" name="title" defaultValue={banner?.title} required maxLength={80} />
      </label>
      <label className="block">Subtitle (optional)
        <input className="input mt-1" name="subtitle" defaultValue={banner?.subtitle ?? ""} maxLength={160} />
      </label>
      <label className="block">Link (optional)
        <input className="input mt-1" name="link" defaultValue={banner?.link ?? ""} placeholder="/shop" />
      </label>
      <label className="block">{banner ? "Replace image (optional)" : "Image"}
        <input className={file} type="file" name="image" accept={TYPES.join()} required={!banner} />
      </label>
      <label className="block">Phone image (optional)
        <input className={file} type="file" name="mobile" accept={TYPES.join()} />
      </label>
      {banner?.mobile_image_url && (
        <label className="flex min-h-11 items-center gap-2">
          <input type="checkbox" checked={dropMobile} onChange={e => setDropMobile(e.target.checked)} />
          Remove the current phone image
        </label>
      )}
      {/* Keyed so it follows the Show/Hide button on the card. */}
      <label key={String(banner?.is_active)} className="flex min-h-11 items-center gap-2">
        <input type="checkbox" name="is_active" defaultChecked={banner?.is_active ?? true} />
        Show on the store
      </label>
      {state.error && <p role="alert" className="text-ruby">{state.error}</p>}
      {state.ok && <p role="status" className="font-medium text-emerald">{state.ok}</p>}
      <button className="btn-dark" disabled={!!busy}>{busy || (banner ? "Save banner" : "Add banner")}</button>
    </form>
  );
}
