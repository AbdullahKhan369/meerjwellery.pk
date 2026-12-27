import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ActionForm from "@/components/admin/shell/ActionForm";
import { signIn, signOut } from "./actions";

export default async function LoginPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (user) {
    const { data: isAdmin } = await supabase.rpc("is_admin");
    if (isAdmin) redirect("/admin");
  }

  return (
    <main className="grid min-h-svh place-items-center bg-ink p-4">
      <div className="card w-full max-w-sm !p-6">
        <img src="/brand/mark.png" alt="Meer Jewellery" width={54} height={54} className="mb-5 rounded-lg" />
        {user ? (
          <>
            <h1 className="text-2xl">Not an admin</h1>
            <p role="alert" className="mt-3 text-sm">
              <strong className="break-all">{user.email}</strong> is signed in but has no admin access.
              Sign out and use the store owner’s account.
            </p>
            <form action={signOut} className="mt-6">
              <button className="btn-dark w-full">Sign out</button>
            </form>
          </>
        ) : (
          <>
            <h1 className="mb-6 text-2xl">Admin sign in</h1>
            <ActionForm action={signIn} submitLabel="Sign in" pendingLabel="Signing in…" fullWidth>
              <label className="block text-sm">Email
                <input className="input mt-1" type="email" name="email" autoComplete="username" required />
              </label>
              <label className="block text-sm">Password
                <input className="input mt-1" type="password" name="password" autoComplete="current-password" required />
              </label>
            </ActionForm>
          </>
        )}
      </div>
    </main>
  );
}
