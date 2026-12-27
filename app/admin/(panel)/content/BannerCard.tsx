"use client";
/* eslint-disable @next/next/no-img-element */
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import type { FormState } from "@/components/admin/shell/ActionForm";
import { deleteBanner, moveBanner, setBannerActive } from "./actions";
import BannerForm, { type Banner } from "./BannerForm";

export default function BannerCard({ banner, first, last }: { banner: Banner; first: boolean; last: boolean }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const router = useRouter();
  const run = (job: () => Promise<FormState>) => start(async () => {
    setError("");
    try { setError((await job()).error ?? ""); router.refresh(); }
    catch { setError("Could not reach the server. Try again."); }
  });
  const small = "min-h-11 rounded-md border border-ink/20 px-3 text-sm disabled:opacity-40";

  return (
    <li className="card" aria-busy={pending}>
      <div className="flex flex-col gap-3 sm:flex-row">
        <img src={banner.image_url} alt="" loading="lazy" className="h-28 w-full rounded-md object-cover sm:w-48" />
        <div className="min-w-0">
          <h3 className="break-words text-lg">{banner.title}</h3>
          <p className="text-sm">{banner.is_active ? "Showing on the store" : "Hidden"}</p>
          <p className="break-all text-sm text-ink/70">{banner.link}</p>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button className={small} disabled={pending || first} onClick={() => run(() => moveBanner(banner.id, -1))} aria-label={`Move ${banner.title} up`}>Move up</button>
        <button className={small} disabled={pending || last} onClick={() => run(() => moveBanner(banner.id, 1))} aria-label={`Move ${banner.title} down`}>Move down</button>
        <button className={small} disabled={pending} onClick={() => run(() => setBannerActive(banner.id, !banner.is_active))}>{banner.is_active ? "Hide" : "Show"}</button>
        <button className={`${small} text-ruby`} disabled={pending}
          onClick={() => { if (confirm(`Delete the banner “${banner.title}”?`)) run(() => deleteBanner(banner.id)); }}>Delete</button>
      </div>
      {error && <p role="alert" className="mt-2 text-sm text-ruby">{error}</p>}
      <details className="mt-3">
        <summary className="min-h-11 cursor-pointer py-3 text-sm font-medium">Edit banner</summary>
        <BannerForm banner={banner} />
      </details>
    </li>
  );
}
