import "./globals.css";
import type { Metadata, Viewport } from "next";
import { getSettings } from "@/components/store/shell/data";


export async function generateMetadata(): Promise<Metadata> {
  const name = (await getSettings())?.store_name || "Jewellery";
  return {
    metadataBase: process.env.NEXT_PUBLIC_SITE_URL ? new URL(process.env.NEXT_PUBLIC_SITE_URL) : undefined,
    title: { default: name, template: `%s | ${name}` },
    description: `Artificial jewellery from ${name}. Cash on delivery across Pakistan.`,
  };
}

export const viewport: Viewport = { themeColor: "#0B231C" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" >
      <body>{children}</body>
    </html>
  );
}
