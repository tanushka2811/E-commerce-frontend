import { Suspense } from "react";
import { Header, Footer } from "../../components/shell";
import { StoreProvider } from "../../components/provider";
import { Studio } from "../../components/studio";
import { Campaign } from "../../components/campaign";
import { DemoEdit } from "./samples";
export const metadata = {
  title: "Summer collection | FORM / 01",
  robots: { index: false, follow: false },
};
export default function Demo() {
  return (
    <Suspense fallback={<p>Loading preview...</p>}>
      <StoreProvider demo>
        <Header demo />
        <main>
          <Campaign demo />
          <DemoEdit />
          <Studio />
        </main>
        <Footer demo />
      </StoreProvider>
    </Suspense>
  );
}
