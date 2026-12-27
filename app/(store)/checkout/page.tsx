import CheckoutForm from "@/components/store/checkout/CheckoutForm";
import { getSettings } from "@/components/store/checkout/data";
import { PageTitle, Shell } from "@/components/store/checkout/ui";

export const metadata = { title: "Checkout", robots: { index: false } };

export default async function CheckoutPage() {
  const s = await getSettings();
  return (
    <Shell>
      <PageTitle>Checkout</PageTitle>
      <CheckoutForm deliveryFee={s.delivery_fee} freeOver={s.free_delivery_over} />
    </Shell>
  );
}
