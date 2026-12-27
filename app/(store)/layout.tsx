import "@fontsource-variable/cormorant-garamond/wght.css";
import "@fontsource-variable/cormorant-garamond/wght-italic.css";
import "@fontsource-variable/dm-sans/wght.css";
import "@/components/store/shell/shell.css";
import "@/components/store/shell/boutique.css";
import "@/components/store/product/shopping.css";
import Footer from "@/components/store/shell/Footer";
import Header from "@/components/store/shell/Header";
import PageFade from "@/components/store/shell/PageFade";
import { getCategories, getSettings, query } from "@/components/store/shell/data";
import { whatsappHref } from "@/components/store/shell/links";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const [settings, categories, pages] = await Promise.all([
    getSettings(),
    getCategories(),
    query<{ slug: string; title: string }[]>(db => db.from("pages").select("slug,title").order("title")),
  ]);
  const storeName = settings?.store_name || "Jewellery";
  const announcement = settings?.announcement?.trim() || null;

  return (
    <div className="sh-root" style={{ "--ann": announcement ? "2rem" : "0px" } as React.CSSProperties}>
      <a href="#main" className="sh-skip">Skip to content</a>
      <Header storeName={storeName} announcement={announcement} whatsapp={whatsappHref(settings?.whatsapp)} categories={categories.data ?? []} />
      <main id="main" tabIndex={-1}><PageFade>{children}</PageFade></main>
      <Footer settings={settings} storeName={storeName} categories={categories.data ?? []} pages={pages.data ?? []} />
    </div>
  );
}
