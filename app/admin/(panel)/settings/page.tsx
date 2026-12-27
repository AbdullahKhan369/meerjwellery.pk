import ActionForm from "@/components/admin/shell/ActionForm";
import { requireAdmin } from "@/lib/admin/auth";
import type { Settings } from "@/lib/types";
import { saveSettings } from "./actions";

type FieldProps = React.InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string };

function Field({ label, hint, ...props }: FieldProps) {
  return (
    <label className="block text-sm font-medium">{label}
      <input className="input mt-1 font-normal" {...props} />
      {hint && <span className="mt-1 block text-xs font-normal text-ink/70">{hint}</span>}
    </label>
  );
}

export default async function SettingsPage() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("settings").select("*").eq("id", 1).single();
  if (error) throw new Error(error.message);
  const s = data as Settings;

  return (
    <>
      <h1 className="mb-4 text-3xl">Settings</h1>
      <div className="card max-w-xl">
        <ActionForm action={saveSettings} submitLabel="Save settings" warnUnsaved>
          <Field label="Store name" name="store_name" defaultValue={s.store_name} required maxLength={60} />
          <Field label="WhatsApp number" name="whatsapp" type="tel" defaultValue={s.whatsapp} required
            hint="Customers message this number after ordering. 03XXXXXXXXX is converted to 92XXXXXXXXXX." />
          <Field label="Delivery fee (Rs.)" name="delivery_fee" type="number" min={0} step={1} inputMode="numeric" defaultValue={s.delivery_fee} required />
          <Field label="Free delivery from (Rs.)" name="free_delivery_over" type="number" min={0} step={1} inputMode="numeric"
            defaultValue={s.free_delivery_over ?? ""} hint="Leave empty to always charge delivery." />
          <Field label="Announcement" name="announcement" defaultValue={s.announcement ?? ""} maxLength={160} hint="Leave empty to hide it." />
          <Field label="Instagram link" name="instagram" type="url" defaultValue={s.instagram ?? ""} placeholder="https://" />
          <Field label="Facebook link" name="facebook" type="url" defaultValue={s.facebook ?? ""} placeholder="https://" />
        </ActionForm>
      </div>
    </>
  );
}
