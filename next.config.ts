import type { NextConfig } from "next";
const storage = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL!);
// Public Supabase credentials are bundled into browser JavaScript.
const publicKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
function isPublicKey(key: string) {
  if (key.startsWith("sb_publishable_")) return true;
  try {
    return JSON.parse(Buffer.from(key.split(".")[1], "base64url").toString()).role === "anon";
  } catch { return false; }
}
if (!isPublicKey(publicKey)) throw new Error("Use a Supabase publishable or anon key for NEXT_PUBLIC_SUPABASE_ANON_KEY.");
if (process.env.NODE_ENV === "production" && storage.protocol !== "https:") {
  throw new Error("Production Supabase URL must use HTTPS.");
}
const config: NextConfig = {
  poweredByHeader: false,
  images: {
    remotePatterns: [{
      protocol: "https", hostname: storage.hostname, port: "",
      pathname: "/storage/v1/object/public/media/**",
    }],
    maximumRedirects: 0,
  },
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Referrer-Policy", value: "no-referrer" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ...(process.env.NODE_ENV === "production" ? [
          { key: "Strict-Transport-Security", value: "max-age=31536000" },
        ] : []),
      ],
    }, {
      source: "/:area(admin|order|checkout|track)/:path*",
      headers: [
        { key: "Cache-Control", value: "private, no-store" },
        { key: "X-Robots-Tag", value: "noindex, nofollow" },
      ],
    }];
  },
};
export default config;
