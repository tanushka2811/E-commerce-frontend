import { Suspense } from "react";
import { StoreProvider } from "../../components/provider";
import { Header, Footer } from "../../components/shell";
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div role="status">Loading collection...</div>}>
      <StoreProvider>
        <Header />
        {children}
        <Footer />
      </StoreProvider>
    </Suspense>
  );
}
