import { notFound } from "next/navigation";
import Link from "next/link";
import { Suspense } from "react";
import { catalogue } from "./catalogue";
async function loadItems() {
  try {
    const result = await fetch(
      "http://127.0.0.1:" + (process.env.API_PORT || 4000) + "/v1/dev/fixtures",
      { cache: "no-store", signal: AbortSignal.timeout(5000) },
    );
    if (!result.ok) throw Error();
    return catalogue.parse(await result.json());
  } catch {
    return null;
  }
}
async function Stock() {
  const items = await loadItems();
  if (items) {
    return (
      <div className="rows">
        {items.map((item) => (
          <article key={item.sku}>
            <div>
              <small>
                {item.category} · {item.status}
              </small>
              <h3>{item.name}</h3>
              <p>
                {item.colour} / {item.size} · {item.sku}
              </p>
            </div>
            <div>
              <strong>
                {new Intl.NumberFormat("en-IN", {
                  style: "currency",
                  currency: "INR",
                  minimumFractionDigits: 0,
                }).format(item.price / 100)}
              </strong>
              <p>
                {item.available ? item.available + " available" : "Sold out"}
              </p>
            </div>
          </article>
        ))}
      </div>
    );
  } else {
    return (
      <p role="alert">
        Catalogue unavailable. Check the API and database, then refresh.
      </p>
    );
  }
}
export default function Catalogue() {
  if (process.env.NODE_ENV !== "development") notFound();
  return (
    <main className="edit">
      <Link href="/">← FORM / 01</Link>
      <h1>Catalogue</h1>
      <p className="eyebrow">Development / Read only</p>
      <Suspense fallback={<p>Loading stock…</p>}>
        <Stock />
      </Suspense>
    </main>
  );
}
