import AdminShell from "@/components/admin/shell/AdminShell";
import { requireAdmin } from "@/lib/admin/auth";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const { supabase, user } = await requireAdmin();
  const { data } = await supabase.from("settings").select("store_name").eq("id", 1).maybeSingle();
  return <AdminShell storeName={data?.store_name ?? "Store admin"} email={user.email ?? ""}>{children}</AdminShell>;
}
