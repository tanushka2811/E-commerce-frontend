"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Search } from "lucide-react";
import { usePathname, useSearchParams } from "next/navigation";
import { useGetProductsQuery, useGetCategoriesQuery } from "../lib/api";
import { departments, departmentLink, styles, includeStyles } from "../lib/styles";
import { ProductCard } from "./product";
import { Button } from "./ui/button";
import { Skeleton } from "./ui/skeleton";
import type { Category, ProductSummary } from "../lib/contracts";

type Style = { item: ProductSummary; sampleImage?: string; category?: string };

function leaves(tree: Category[]): Category[] {
  return tree.flatMap((c) => (c.children.length ? leaves(c.children) : [c]));
}

export function Loading() {
  return (
    <div className="gridlooks" role="status" aria-label="Loading collection">
      {[1, 2, 3, 4].map((id) => <Skeleton key={id} className="aspect-[3/4]" />)}
    </div>
  );
}

const looks = [
  ["Dresses", "coast", "Seaside florals"],
  ["Layers", "tailor", "Soft tailoring"],
  ["Denim", "jacket", "Off-duty denim"],
];

export function Lookbook() {
  if (!includeStyles) return null;
  return (
    <section className="lookbook selection" id="lookbook">
      <p className="eyebrow">Shop by category</p>
      <h2>Ways to <i>wear it.</i></h2>
      <div className="looks">
        {looks.map(([category, photo, label]) => (
          <Link key={category} href={departmentLink(category)}>
            <Image fill sizes="(max-width:680px) 84vw, 33vw"
              src={"/edit/" + photo + ".webp"} alt={label} />
            <span><small>Shop {category}</small>{label}</span>
            <ArrowUpRight />
          </Link>
        ))}
      </div>
    </section>
  );
}

// The campaign samples for these two photos stand in for the seeded
// products only while inventory cannot be reached.
function samples(offline: boolean) {
  return includeStyles ? styles.filter(({ item }) =>
    offline || !["tee", "jeans"].includes(item.id)
  ) : [];
}

function Cards({ rows }: { rows: Style[] }) {
  return (
    <div className="gridlooks">
      {rows.map((style) => <ProductCard key={style.item.id} {...style} />)}
    </div>
  );
}

function Offline({ retry }: { retry: () => void }) {
  return (
    <div className="offline" role="status">
      {includeStyles ? "Preview styles only. Live inventory is offline." : "Inventory is offline."}
      {" "}<button className="underline-link" onClick={retry}>Retry products</button>
    </div>
  );
}

export function Arrivals() {
  const { data, isError, refetch } = useGetProductsQuery({});
  const published = (data?.items ?? []).map((item) => ({ item }));
  const preview = samples(isError && !data);
  const featured = ["sky", "tailor", "stripes", "sunday"].flatMap((slug) =>
    preview.filter(({ item }) => item.slug === slug)
  );
  const rows = [...featured.slice(0, 2), ...published, ...featured.slice(2)];
  if (!data && !isError && !includeStyles) return <Loading />;
  return (
    <>
      <Cards rows={rows.slice(0, 4)} />
      {isError && <Offline retry={refetch} />}
      {data && !rows.length && <p>More styles are coming soon.</p>}
    </>
  );
}

export function Collection({ search = false }: { search?: boolean }) {
  const params = useSearchParams();
  const pathname = usePathname();
  const q = params.get("q")?.trim().slice(0, 80) || "";
  const size = params.get("size") || "";
  const category = params.get("category") || "";
  const cursor = params.get("cursor") || "";
  const sort = params.get("sort") || "";
  const categories = useGetCategoriesQuery();
  const { currentData: data, isError, isFetching, refetch } =
    useGetProductsQuery({ q, size, category, cursor });
  const choices = new Map(departments.map((name) => [name.toLowerCase(), name as string]));
  for (const leaf of leaves(categories.data ?? [])) choices.set(leaf.slug, leaf.name);

  function update(changes: Record<string, string>) {
    const next = new URLSearchParams(params);
    next.delete("cursor");
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    window.history.pushState(null, "", pathname + (next.size ? "?" + next : ""));
  }

  const preview = cursor ? [] : samples(isError && !data).filter((style) => {
    const { item } = style;
    return (!category || style.category.toLowerCase() === category)
      && (!size || item.variants.some((v) => v.available && v.size === size))
      && [item.name, item.fabric, style.category, item.variants[0].colour]
        .join(" ").toLowerCase().includes(q.toLowerCase());
  });
  const published = (data?.items ?? [])
    .filter((item) => !size || item.variants.some((v) => v.available && v.size === size))
    .map((item) => ({ item }));
  const rows: Style[] = [...preview.slice(0, 2), ...published, ...preview.slice(2)];
  if (sort === "low" || sort === "high") {
    rows.sort((a, b) => (a.item.pricePaise - b.item.pricePaise) * (sort === "low" ? 1 : -1));
  }

  return (
    <main className="wrap page catalogue">
      <p className="eyebrow">FORM / 01 &nbsp; — &nbsp; Summer Edit</p>
      <h1>{search ? "Search" : choices.get(category) || "Shop All"}</h1>
      <form className="filters" key={params.toString()}
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          update({ q: String(form.get("q")).trim(), size: String(form.get("size")), category: String(form.get("category")) });
        }}>
        <label><Search size={16} /> Search
          <input type="search" name="q" id="search" autoFocus={search} defaultValue={q} maxLength={80} placeholder="Search the collection" />
        </label>
        <label>Category
          <select name="category" id="category" defaultValue={category}>
            <option value="">All categories</option>
            {[...choices].map(([slug, label]) => <option key={slug} value={slug}>{label}</option>)}
          </select>
        </label>
        <label>Size
          <select name="size" id="size" defaultValue={size}>
            <option value="">All sizes</option>
            {["XS", "S", "M", "L", "XL", "26", "28", "30", "32"].map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <Button type="submit">Apply</Button>
        <Button type="button" variant="ghost" onClick={() => {
          window.history.pushState(null, "", pathname);
          document.querySelector<HTMLFormElement>(".filters")?.reset();
        }}>Reset</Button>
      </form>
      <div className="line results">
        <span role="status">{isFetching ? "Refreshing…" : rows.length + (rows.length === 1 ? " style" : " styles")}</span>
        <select aria-label="Sort styles on this page" value={sort} onChange={(e) => update({ sort: e.target.value, cursor })}>
          <option value="">Featured</option>
          <option value="low">Price low to high</option>
          <option value="high">Price high to low</option>
        </select>
      </div>
      {!data && !isError ? <Loading /> : rows.length ? <Cards rows={rows} /> : (
        <div className="empty-state">
          <h2>{isError && !includeStyles ? "Collection unavailable" : "No matching styles"}</h2>
          <Link className="underline-link" href={pathname}>Clear filters</Link>
        </div>
      )}
      {data?.nextCursor && (
        <Button className="mt-8" onClick={() => {
          update({ cursor: data.nextCursor! });
          window.scrollTo(0, 0);
        }}>Next page</Button>
      )}
      {isError && <Offline retry={refetch} />}
      {categories.isError && <button className="underline-link" onClick={() => categories.refetch()}>Retry categories</button>}
    </main>
  );
}
