import TrackForm from "@/components/store/checkout/TrackForm";
import { PageTitle, Shell } from "@/components/store/checkout/ui";

export const metadata = { title: "Track your order" };

export default async function TrackPage({ searchParams }: { searchParams: Promise<{ order?: string | string[] }> }) {
  const { order } = await searchParams;
  return (
    <Shell narrow>
      <PageTitle>Track your order</PageTitle>
      <p className="mt-3 opacity-80">Enter your order number and the mobile number you ordered with.</p>
      <TrackForm initialOrder={typeof order === "string" ? order.slice(0, 16) : ""} />
    </Shell>
  );
}
