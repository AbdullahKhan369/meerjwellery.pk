import Link from "next/link";

/** W1's store layout provides the header, footer and <main>. */
export function Shell({ children, narrow }: { children: React.ReactNode; narrow?: boolean }) {
  return <div className={`mx-auto w-full px-4 py-10 sm:px-6 lg:py-16 ${narrow ? "max-w-2xl" : "max-w-6xl"}`}>{children}</div>;
}

export const PageTitle = ({ children }: { children: React.ReactNode }) => (
  <h1 className="text-4xl leading-tight break-words sm:text-5xl">{children}</h1>
);

export function EmptyState({ title, text, href = "/shop", action = "Browse the shop" }:
  { title: string; text: string; href?: string; action?: string }) {
  return (
    <div className="py-16 text-center">
      <h2 className="text-3xl">{title}</h2>
      <p className="mx-auto mt-3 max-w-sm opacity-80">{text}</p>
      <Link href={href} className="btn-dark mt-8">{action}</Link>
    </div>
  );
}

export function Skeleton({ label = "Loading" }: { label?: string }) {
  return (
    <div role="status" className="mt-8 animate-pulse space-y-4">
      <span className="sr-only">{label}</span>
      <div className="h-24 rounded-md bg-ink/10" />
      <div className="h-24 rounded-md bg-ink/10" />
      <div className="h-12 w-2/3 rounded-full bg-ink/10" />
    </div>
  );
}

export const LoadingPage = ({ narrow }: { narrow?: boolean }) => (
  <Shell narrow={narrow}><Skeleton /></Shell>
);
