"use server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { FormState } from "@/components/admin/shell/ActionForm";

export async function signIn(_: FormState, data: FormData): Promise<FormState> {
  const email = String(data.get("email") ?? "").trim();
  const password = String(data.get("password") ?? "");
  if (!email || !password) return { error: "Enter your email and password." };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    if (error.code === "invalid_credentials") return { error: "Email or password is incorrect." };
    if (error.status === 429) return { error: "Too many attempts. Wait a minute and try again." };
    return { error: "Could not sign in. Check your connection and try again." };
  }
  const { data: isAdmin } = await supabase.rpc("is_admin");
  redirect(isAdmin ? "/admin" : "/admin/login?error=denied");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}
