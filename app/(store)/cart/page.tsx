import CartView from "@/components/store/checkout/CartView";
import { getSettings } from "@/components/store/checkout/data";
import { PageTitle, Shell } from "@/components/store/checkout/ui";

export const metadata = { title: "Your bag", robots: { index: false } };

export default async function CartPage() {
  const s = await getSettings();
  return (
    <Shell>
      <PageTitle>Your bag</PageTitle>
      <CartView deliveryFee={s.delivery_fee} freeOver={s.free_delivery_over} />
    </Shell>
  );
}
