import Link from "next/link";
import Empty from "@/components/admin/orders/Empty";

export default function NotFound() {
  return <Empty title="Order not found."><Link className="underline underline-offset-4" href="/admin/orders">Back to orders</Link></Empty>;
}
