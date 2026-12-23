import { Suspense } from "react";
import { Collection, Loading } from "@/components/collection";

export const metadata = { title: "Search | FORM / 01", robots: { index: false } };

export default function Search() {
  return <Suspense fallback={<Loading />}><Collection search /></Suspense>;
}
