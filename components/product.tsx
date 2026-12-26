"use client";
import { Heart } from "lucide-react";
import { useShopping } from "./shopping";
import { Tilt } from "./tilt";

import React, { useState, ViewTransition } from "react";
import Link from "next/link";
import Image from "next/image";
import type { ProductSummary, VariantOption } from "../lib/contracts";
import { useGetProductQuery } from "../lib/api";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
  DialogTitle,
  DialogDescription,
} from "./ui/dialog";
import {
  Accordion,
  AccordionItem,
  AccordionContent,
  AccordionTrigger,
} from "./ui/accordion";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Skeleton } from "./ui/skeleton";
export function Price({ paise }: { paise: number }) {
  return (
    <span>
      {new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 0,
      }).format(paise / 100)}
    </span>
  );
}
export function ColourSwatch({
  option,
  selected,
  onClick,
}: {
  option: VariantOption;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button className="swatch" aria-pressed={selected} onClick={onClick}>
      <span style={{ background: option.hex }} />
      {option.colour}
    </button>
  );
}
export function SizePicker({
  variants,
  initial = "",
  onAdd,
}: {
  variants: VariantOption[];
  initial?: string;
  onAdd?: (option: VariantOption) => void;
}) {
  const [colour, setColour] = useState(variants[0].colour);
  const [id, choose] = useState(initial);
  const current = variants.find((v) => v.id === id);
  return (
    <div>
      <div className="options">
        {Array.from(new Map(variants.map((v) => [v.colour, v])).values()).map(
          (v) => (
            <ColourSwatch
              key={v.colour}
              option={v}
              selected={colour === v.colour}
              onClick={() => {
                setColour(v.colour);
                choose("");
              }}
            />
          ),
        )}
      </div>
      <p className="eyebrow">Size</p>
      <div className="options">
        {variants
          .filter((v) => v.colour === colour)
          .map((v) => (
            <button
              className="size"
              key={v.id}
              disabled={!v.available}
              aria-pressed={id === v.id}
              onClick={() => choose(v.id)}
            >
              {v.size}
              {!v.available && " · Sold out"}
            </button>
          ))}
      </div>
      <p aria-live="polite">
        {current ? (
          <>
            {current.colour} / {current.size} ·{" "}
            <Price paise={current.pricePaise} />
          </>
        ) : (
          "Select an available size"
        )}
      </p>
      {onAdd && (
        <Button
          className="add-style"
          disabled={!current?.available}
          onClick={() => current && onAdd(current)}
        >
          Add to bag
        </Button>
      )}
    </div>
  );
}
function Details({
  slug,
  onAdd,
}: {
  slug: string;
  onAdd: (option: VariantOption) => void;
}) {
  const { data, isError, refetch } = useGetProductQuery(slug);
  if (isError) return <Button onClick={() => refetch()}>Retry details</Button>;
  if (!data) return <Skeleton className="h-40" />;
  return (
    <>
      <SizePicker variants={data.variants} onAdd={onAdd} />
      <Accordion type="single" collapsible>
        <AccordionItem value="care">
          <AccordionTrigger>Fabric, fit & care</AccordionTrigger>
          <AccordionContent>
            {data.fabric} · {data.fit} · {data.care}
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </>
  );
}
const images: Record<string, string> = {
  "everyday-tee": "/edit/shop/tee.webp",
  "straight-jean": "/edit/shop/jeans.webp",
};
export function productImage(slug: string, sampleImage?: string) {
  return sampleImage ? "/edit/shop/" + sampleImage + ".webp" : images[slug];
}
// Every product photo has a close-up cropped from the same shot.
export function detailImage(src: string) {
  return src.replace(".webp", "-detail.webp");
}
export function MorphPhoto({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <ViewTransition name={"photo-" + id} share="morph" default="none">
      {children}
    </ViewTransition>
  );
}
function QuickSizes({
  item,
  onAdd,
}: {
  item: ProductSummary;
  onAdd: (option: VariantOption) => void;
}) {
  if (new Set(item.variants.map((v) => v.colour)).size > 1) return null;
  return (
    <div className="quick-sizes" role="group" aria-label={"Quick add " + item.name}>
      <span aria-hidden="true">Quick add</span>
      <div>
        {item.variants.map((v) => (
          <button
            key={v.id}
            disabled={!v.available}
            aria-label={"Add " + item.name + ", size " + v.size}
            onClick={() => onAdd(v)}
          >
            {v.size}
          </button>
        ))}
      </div>
    </div>
  );
}
export function productLink(slug: string, sampleImage?: string) {
  return "/products/" + (sampleImage ? "preview-" : "") + slug;
}
export function ProductCard({
  item,
  preview = false,
  sampleImage,
  category,
  morph = false,
}: {
  item: ProductSummary;
  preview?: boolean;
  // Names must be unique on a page, so only the main grid opts in.
  morph?: boolean;
  sampleImage?: string;
  category?: string;
}) {
  const [failed, setFailed] = useState(false);
  const src = productImage(item.slug, sampleImage);
  const [visible, show] = useState(false);
  const shop = useShopping();
  const href = productLink(item.slug, sampleImage);
  const linked = !preview && !shop.demo;
  function closePanel() {
    shop.open("");
    show(false);
  }
  const liked = shop.saved.some((s) => s.item.id === item.id);
  function add(option: VariantOption) {
    shop.change({ item, sampleImage }, option, 1);
    show(false);
    shop.open("Your bag");
  }
  const photo = src && (
    <Image
      fill
      src={src}
      sizes="(max-width:960px) 46vw, 25vw"
      alt={item.name}
      onError={() => setFailed(true)}
    />
  );
  return (
    <article className="product">
      <Dialog open={visible} onOpenChange={show}>
        {!preview && (
          <button
            className="save-style"
            aria-pressed={liked}
            aria-label={"Save " + item.name}
            onClick={() => shop.toggle({ item, sampleImage })}
          >
            <Heart size={19} fill={liked ? "currentColor" : "none"} />
          </button>
        )}
        <Tilt>
          <div className="photo">
            <DialogTrigger className="peek" aria-label={"Preview " + item.name}>+</DialogTrigger>
            {linked ? (
              <Link className="card-target" href={href} onClick={closePanel} aria-label={"View " + item.name} />
            ) : (
              <DialogTrigger className="card-target" aria-label={"View " + item.name} />
            )}
            {src && !failed && !preview ? (
              <>
                {morph ? <MorphPhoto id={item.id}>{photo}</MorphPhoto> : photo}
                <Image
                  fill
                  className="closeup"
                  src={detailImage(src)}
                  sizes="(max-width:960px) 46vw, 25vw"
                  alt=""
                />
                <QuickSizes item={item} onAdd={add} />
              </>
            ) : (
              <span>Image unavailable</span>
            )}
            {!item.variants.some((v) => v.available) && (
              <Badge className="absolute left-4 top-4">Sold out</Badge>
            )}
          </div>
        </Tilt>
        {category && <small>{category}</small>}
        <div className="line">
          <h3>{linked ? <Link href={href} onClick={closePanel}>{item.name}</Link> : item.name}</h3>
          <Price paise={item.pricePaise} />
        </div>
        <p>
          {item.fabric} ·{" "}
          {[...new Set(item.variants.map((v) => v.colour))].join(" / ")}
        </p>
        <DialogTrigger asChild>
          <Button className="mt-4" variant="outline">
            View sizes
          </Button>
        </DialogTrigger>
        <DialogContent className="quick-shop">
          {src && !failed && !preview && (
            <Image
              className="detail-photo"
              src={src}
              alt={item.name}
              width={600}
              height={800}
            />
          )}
          <div className="detail-info">
            <DialogTitle>{item.name}</DialogTitle>
            <DialogDescription>
              {item.fabric} &middot; <Price paise={item.pricePaise} />
            </DialogDescription>
            {preview || sampleImage ? (
              <SizePicker
                variants={item.variants}
                onAdd={preview ? undefined : add}
              />
            ) : (
              <Details slug={item.slug} onAdd={add} />
            )}
            {linked && <Link className="underline-link" href={href} onClick={closePanel}>View product details</Link>}
          </div>
        </DialogContent>
      </Dialog>
    </article>
  );
}
