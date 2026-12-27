import Link from "next/link";
export default function NotFound() {
  return <div className="card m-4"><p>This product does not exist. It may have been deleted.</p><Link className="btn-line mt-3" href="/admin/products">Back to products</Link></div>;
}
