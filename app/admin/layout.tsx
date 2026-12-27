import type { Metadata } from "next";
import "@fontsource-variable/dm-sans/wght.css";
import "./admin.css";

export const metadata: Metadata = { title: "Store admin", robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="admin-ui">{children}</div>;
}
