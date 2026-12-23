import { Suspense } from "react";
import { Collection, Loading } from "@/components/collection";

export const metadata = { title: "Shop the collection | FORM / 01" };

export default function Shop() {
  return <Suspense fallback={<Loading />}><Collection /></Suspense>;
}
