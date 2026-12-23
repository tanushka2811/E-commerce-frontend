import { Suspense } from "react";
import { ProductPage } from "@/components/product-page";

export const metadata = { title: "Product details | FORM / 01" };

export default function Product() {
  return (
    <Suspense fallback={<p role="status">Loading style…</p>}>
      <ProductPage />
    </Suspense>
  );
}
