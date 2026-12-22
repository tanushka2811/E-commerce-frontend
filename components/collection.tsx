"use client";
import React from "react";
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
            {leaves(categories.data ?? []).map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <Label htmlFor="size">Size</Label>
          <select id="size" {...register("size")}>
            <option value="">All sizes</option>
            {["S", "M", "L", "28", "30"].map((s) => (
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
        <div className="notice" role="alert">
          We couldn’t load the collection.{" "}
          <button onClick={() => refetch()}>Retry products</button>
        </div>
      ) : !data ? (
        <Loading />
      ) : (
        <>
          <div className="line">
            <span role="status">
              {isFetching
                ? "Refreshing…"
                : data.items.length +
                  (data.items.length === 1 ? " style" : " styles")}
            </span>
            <button onClick={() => refetch()} disabled={isFetching}>
              Refresh
            </button>
          </div>
          {data.items.length ? (
            <div className="gridlooks">
              {data.items.map((item) => (
                <ProductCard key={item.id} item={item} />
              ))}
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
