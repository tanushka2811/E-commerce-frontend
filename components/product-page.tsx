"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Heart, ArrowUpRight } from "lucide-react";
import { includeStyles, styles, departmentLink } from "@/lib/styles";
import { useGetProductQuery } from "@/lib/api";
import { useShopping } from "./shopping";
import { detailImage, MorphPhoto, Price, ProductCard, productImage, SizePicker } from "./product";

export function ProductPage() {
  const { slug } = useParams<{ slug: string }>();
  const sample = includeStyles && slug.startsWith("preview-")
    ? styles.find((s) => s.item.slug === slug.slice(8))
    : undefined;
  const { currentData, isError, error, refetch } = useGetProductQuery(slug, { skip: !!sample });
  const shop = useShopping();
  const item = sample?.item ?? currentData;
  if (!item) {
    const missing = error && "status" in error && error.status === 404;
    return (
      <main className="wrap page empty-state">
        <h1 role="status">{isError ? "Style unavailable" : "Loading style…"}</h1>
        {isError && !missing && <button className="underline-link" onClick={() => refetch()}>Retry details</button>}
        <Link className="underline-link" href="/shop">Return to shop</Link>
      </main>
    );
  }
  const style = { item, sampleImage: sample?.sampleImage };
  const src = productImage(item.slug, style.sampleImage);
  const photo = src && <Image src={src} alt={item.name} fill preload sizes="(max-width:760px) 100vw, 50vw" />;
  // Same category first, then the rest of the edit.
  const related = sample
    ? styles.filter((s) => s !== sample)
        .sort((a, b) => Number(b.category === sample.category) - Number(a.category === sample.category))
        .slice(0, 4)
    : [];
  const liked = shop.saved.some((row) => row.item.id === item.id);
  return (
    <main className="wrap detail-page">
      <nav aria-label="Breadcrumb">
        <Link href="/">Home</Link> / <Link href="/shop">Shop</Link> /
        {sample && <><Link href={departmentLink(sample.category)}>{sample.category}</Link> / </>}
        <span>{item.name}</span>
      </nav>
      <div className="detail-layout">
        <div className="gallery">
          <div className="product-image">
            {photo ? <MorphPhoto id={item.id}>{photo}</MorphPhoto> : "Image unavailable"}
          </div>
          {src && (
            <div className="product-closeup">
              <Image src={detailImage(src)} alt={"Close-up of " + item.name} fill sizes="(max-width:760px) 100vw, 50vw" />
            </div>
          )}
        </div>
        <section key={slug}>
          <p className="eyebrow">{sample ? "Collection preview" : "Summer Edit"}</p>
          <h1>{item.name}</h1>
          <div className="product-price"><Price paise={item.pricePaise} /></div>
          <p>{currentData?.description || item.fabric + " in " + item.variants[0].colour.toLowerCase() + "."}</p>
          <SizePicker variants={item.variants} onAdd={(option) => {
            shop.change(style, option, 1);
            shop.open("Your bag");
          }} />
          <button className="save-row" aria-pressed={liked} onClick={() => shop.toggle(style)}>
            <Heart size={17} fill={liked ? "currentColor" : "none"} />
            {liked ? "Saved to wishlist" : "Save to wishlist"}
          </button>
          <details>
            <summary>Fabric &amp; care</summary>
            <p>{item.fabric}. {currentData?.care || "Check the garment label for washing and drying instructions."}</p>
          </details>
          <details>
            <summary>Size &amp; fit</summary>
            <p>{currentData?.fit} Select a colour to see available sizes. Sold-out sizes cannot be added to your bag.</p>
          </details>
          <Link className="underline-link" href="/lookbook">Explore the lookbook <ArrowUpRight size={16} /></Link>
        </section>
      </div>
      {related.length > 0 && (
        <section className="related">
          <div className="section-heading">
            <h2>Wear it <i>with</i></h2>
            <Link className="underline-link" href="/shop">View all <ArrowUpRight size={17} /></Link>
          </div>
          <div className="gridlooks">
            {related.map((s) => <ProductCard key={s.item.id} {...s} />)}
          </div>
        </section>
      )}
    </main>
  );
}
