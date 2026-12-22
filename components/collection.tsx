"use client";
import React from "react";
import { styles } from "../lib/styles";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useGetProductsQuery, useGetCategoriesQuery } from "../lib/api";
import { ProductCard } from "./product";
import { Button } from "./ui/button";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import { Skeleton } from "./ui/skeleton";
import { useForm } from "react-hook-form";
import type { Category, Filters } from "../lib/contracts";
function leaves(tree: Category[]): Category[] {
  return tree.flatMap((c) => (c.children.length ? leaves(c.children) : [c]));
}
function update(filters: Filters) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters))
    if (value) params.set(key, String(value));
  window.history.pushState(
    null,
    "",
    "/" + (params.size ? "?" + params : "") + "#edit",
  );
}
export function Loading() {
  return (
    <div className="gridlooks" role="status" aria-label="Loading collection">
      <Skeleton className="aspect-[3/4]" />
      <Skeleton className="aspect-[3/4]" />
    </div>
  );
}
const includeStyles = process.env.NEXT_PUBLIC_SAMPLE_STYLES !== "false";
const looks = [
  ["Dresses", "coast", "Seaside florals"],
  ["Layers", "tailor", "Soft tailoring"],
  ["Denim", "jacket", "Off-duty denim"],
];

export function Lookbook() {
  if (!includeStyles) return null;
  return (
    <section className="lookbook selection" id="lookbook">
      <p className="eyebrow">The lookbook &nbsp; / &nbsp; 01</p>
      <h2>
        Ways to <i>wear it.</i>
      </h2>
      <div className="looks">
        {looks.map(([category, photo, label]) => (
          <a
            key={category}
            href={"/?category=" + category.toLowerCase() + "#edit"}
            onClick={(event) => {
              if (
                event.ctrlKey ||
                event.metaKey ||
                event.shiftKey ||
                event.altKey
              )
                return;
              event.preventDefault();
              update({ category: category.toLowerCase() });
              document.getElementById("edit")?.scrollIntoView();
            }}
          >
            <Image
              fill
              sizes="(max-width:680px) 84vw, 33vw"
              src={"/edit/" + photo + ".webp"}
              alt={label}
            />
            <span>
              <small>Shop {category}</small>
              {label}
            </span>
            <ArrowUpRight />
          </a>
        ))}
      </div>
    </section>
  );
}

export function Collection() {
  const params = useSearchParams();
  const filters = {
    q: params.get("q") || "",
    size: params.get("size") || "",
    category: params.get("category") || "",
    cursor: params.get("cursor") || "",
  };
  const { register, handleSubmit } = useForm<Filters>({ values: filters });
  const categories = useGetCategoriesQuery();
  const {
    currentData: data,
    isError,
    isFetching,
    refetch,
  } = useGetProductsQuery(filters);
  const available = leaves(categories.data ?? []);
  const extras =
    includeStyles && !filters.cursor
      ? styles.filter(({ category, item }) => {
          if (item.id === "tee" || item.id === "jeans") return false;
          return (
            (!filters.category ||
              category.toLowerCase() === filters.category) &&
            (!filters.size ||
              item.variants.some(
                (v) => v.available && v.size === filters.size,
              )) &&
            [item.name, item.fabric, category, item.variants[0].colour]
              .join(" ")
              .toLowerCase()
              .includes(filters.q.trim().toLowerCase())
          );
        })
      : [];
  const count = (data?.items.length ?? 0) + extras.length;
  const custom = includeStyles
    ? ["Dresses", "Layers", "Tops", "Denim"].filter(
        (label) => !available.some((c) => c.slug === label.toLowerCase()),
      )
    : [];
  const cards = extras.map((style) => (
    <ProductCard key={style.item.id} {...style} />
  ));
  return (
    <>
      <form
        className="filters"
        onSubmit={handleSubmit((values) => update({ ...values, cursor: "" }))}
      >
        <div>
          <Label htmlFor="search">Search</Label>
          <Input
            id="search"
            maxLength={80}
            placeholder="Search the edit"
            {...register("q")}
          />
        </div>
        <div>
          <Label htmlFor="category">Category</Label>
          <select id="category" {...register("category")}>
            <option value="">All categories</option>
            {available.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
            {custom.map((label) => (
              <option key={label} value={label.toLowerCase()}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <Label htmlFor="size">Size</Label>
          <select id="size" {...register("size")}>
            <option value="">All sizes</option>
            {["XS", "S", "M", "L", "XL", "28", "30"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
        <Button type="submit">Apply</Button>
        <Button type="button" variant="ghost" onClick={() => update({})}>
          Reset
        </Button>
      </form>
      {categories.isError && (
        <button onClick={() => categories.refetch()}>Retry categories</button>
      )}
      {isError ? (
        <>
          <div className="notice" role="alert">
            We couldn’t load the collection.{" "}
            <button onClick={() => refetch()}>Retry products</button>
          </div>
          <div className="gridlooks">{cards}</div>
        </>
      ) : !data ? (
        <Loading />
      ) : (
        <>
          <div className="line">
            <span role="status">
              {isFetching
                ? "Refreshing…"
                : count + (count === 1 ? " style" : " styles")}
            </span>
          </div>
          {count ? (
            <div className="gridlooks">
              {data.items.slice(0, 1).map((item) => (
                <ProductCard key={item.id} item={item} />
              ))}
              {cards.slice(0, 1)}
              {data.items.slice(1).map((item) => (
                <ProductCard key={item.id} item={item} />
              ))}
              {cards.slice(1)}
            </div>
          ) : (
            <p>
              No styles match.{" "}
              <button onClick={() => update({})}>Clear filters</button>
            </p>
          )}
          {data.nextCursor && (
            <Button
              onClick={() => update({ ...filters, cursor: data.nextCursor! })}
            >
              Next page
            </Button>
          )}
        </>
      )}
    </>
  );
}
