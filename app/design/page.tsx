import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard, SizePicker } from "../../components/product";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import { Skeleton } from "../../components/ui/skeleton";
export default function Design() {
  if (process.env.NODE_ENV !== "development") notFound();
  const item = {
    id: "preview",
    slug: "sample",
    name: "Everyday Tee",
    pricePaise: 99900,
    fabric: "Cotton",
    variants: ["S", "M", "L"].map((size) => ({
      id: size,
      colour: "Black",
      hex: "#191b1a",
      pricePaise: 99900,
      size,
      available: size !== "L",
    })),
  };
  return (
    <main className="edit">
      <Link href="/">? Back to store</Link>
      <p className="eyebrow">Development / Storefront</p>
      <h1>Design library</h1>
      <div className="options">
        {["#FAF9F6", "#191B1A", "#174C40", "#E5E2DC", "#9E302D"].map((hex) => (
          <div key={hex}>
            <div className="h-12 border" style={{ background: hex }} />
            {hex}
          </div>
        ))}
      </div>
      <div className="gridlooks">
        <ProductCard item={item} preview />
        <div>
          <h3>Size selection</h3>
          <SizePicker variants={item.variants} initial="M" />
          <div className="options">
            <Button className="opacity-80">Hover</Button>
            <Button className="ring-2 ring-offset-2">Focus</Button>
            <Button disabled>Disabled</Button>
          </div>
          <Badge>Sold out</Badge>
          <h3>Loading</h3>
          <Skeleton className="h-24" />
          <h3>Empty</h3>
          <p>No styles match these filters.</p>
          <p className="notice">Collection unavailable</p>
        </div>
      </div>
    </main>
  );
}
