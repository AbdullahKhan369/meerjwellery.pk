import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/** Refreshes the Supabase session cookie and keeps signed-out visitors out of /admin.
 *  The admin check itself happens in requireAdmin() and RLS. */
export async function proxy(request: NextRequest) {
  const origin = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL!).origin;
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const policy = [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https:",
    `connect-src 'self' ${origin}`,
  ].join("; ");
  const next = () => {
    const headers = new Headers(request.headers);
    headers.delete("content-security-policy");
    if (process.env.NODE_ENV === "production") headers.set("Content-Security-Policy", policy);
    const res = NextResponse.next({ request: { headers } });
    if (process.env.NODE_ENV === "production") res.headers.set("Content-Security-Policy", policy);
    return res;
  };
  let response = next();
  if (!/^\/admin(?:\/|$)/.test(request.nextUrl.pathname)) return response;
  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list, headers) => {
        list.forEach(c => request.cookies.set(c.name, c.value));
        response = next();
        list.forEach(c => response.cookies.set(c.name, c.value, c.options));
        Object.entries(headers ?? {}).forEach(([k, v]) => response.headers.set(k, v));
      },
    },
  });
  const { data: { user } } = await supabase.auth.getUser();

  // Server actions (POST) are left to requireAdmin(), which redirects them correctly.
  const isPageLoad = request.method === "GET" || request.method === "HEAD";
  if (!user && isPageLoad && request.nextUrl.pathname !== "/admin/login") {
    const redirect = NextResponse.redirect(new URL("/admin/login", request.url));
    response.cookies.getAll().forEach(c => redirect.cookies.set(c));
    return redirect;
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/|frames/|brand/|favicon.ico|icon.png|apple-icon.png|opengraph-image.png).*)"],
};
