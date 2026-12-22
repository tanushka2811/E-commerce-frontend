"use client";
import { Tilt } from "./tilt";

import React, { useState } from "react";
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
}: {
  variants: VariantOption[];
  initial?: string;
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
    </div>
  );
}
function Details({ slug }: { slug: string }) {
  const { data, isError, refetch } = useGetProductQuery(slug);
  if (isError) return <Button onClick={() => refetch()}>Retry details</Button>;
  if (!data) return <Skeleton className="h-40" />;
  return (
    <>
      <SizePicker variants={data.variants} />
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
  "everyday-tee": "/edit/tee.webp",
  "straight-jean": "/edit/jeans.webp",
};
export function ProductCard({
  item,
  preview = false,
  sampleImage,
  category,
}: {
  item: ProductSummary;
  preview?: boolean;
  sampleImage?: string;
  category?: string;
}) {
  const [failed, setFailed] = useState(false);
  const src = sampleImage
    ? "/edit/" + sampleImage + ".webp"
    : images[item.slug];
  return (
    <article className="product">
      <Dialog>
        <Tilt>
          <DialogTrigger className="photo" aria-label={"Preview " + item.name}>
            <span className="peek" aria-hidden="true">
              +
            </span>
            {src && !failed && !preview ? (
              <Image
                fill
                src={src}
                sizes={
                  sampleImage
                    ? "(max-width:680px) 93vw,(max-width:960px) 45vw,30vw"
                    : "(max-width:680px) 93vw,45vw"
                }
                alt={item.name}
                onError={() => setFailed(true)}
              />
            ) : (
              <span>Image unavailable</span>
            )}
            {!item.variants.some((v) => v.available) && (
              <Badge className="absolute left-4 top-4">Sold out</Badge>
            )}
          </DialogTrigger>
        </Tilt>
        {category && <small>{category}</small>}
        <div className="line">
          <h3>{item.name}</h3>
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
        <DialogContent>
          <DialogTitle>{item.name}</DialogTitle>
          <DialogDescription>
            {sampleImage
              ? "Client preview - Sample sizes and prices"
              : "Check colours and available sizes."}
          </DialogDescription>
          {preview || sampleImage ? (
            <SizePicker variants={item.variants} />
          ) : (
            <Details slug={item.slug} />
          )}
        </DialogContent>
      </Dialog>
    </article>
  );
}
