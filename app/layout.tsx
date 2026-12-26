import "@fontsource-variable/dm-sans";
import "@fontsource-variable/bodoni-moda";
import "@fontsource-variable/bodoni-moda/wght-italic.css";
import "./globals.css";
import "./editorial.css";
import "./shop.css";
import "./storefront.css";
import "./experience.css";
import type { Metadata } from "next";
const url =
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL
    : undefined);
const title = "FORM / 01 — Summer Edit | Dresses, Denim & Essentials";
const description =
  "Discover the FORM / 01 summer collection. Explore summer dresses, linen layers, cotton tees and relaxed denim, with colour, fit and sizing details.";
export const metadata: Metadata = {
  title,
  description,
  ...(url
    ? {
        metadataBase: new URL(url),
        openGraph: {
          type: "website",
          title,
          description,
          images: [
            {
              url: "/edit/summer.webp",
              width: 1672,
              height: 941,
              alt: "FORM / 01 summer campaign",
            },
          ],
        },
        twitter: {
          card: "summary_large_image",
          title,
          description,
          images: ["/edit/summer.webp"],
        },
      }
    : {}),
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
