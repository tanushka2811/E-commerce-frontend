"use client";
import { useState } from "react";
import { ProductCard } from "../../components/product";
import Image from "next/image";
import { ArrowDownRight } from "lucide-react";
const samples = [
  ["Tops", "Sunday Rib Tee", 1199, "Cotton jersey", "Chalk", "#f5f3ed", "tee"],
  [
    "Dresses",
    "Tide Maxi Dress",
    3990,
    "Chiffon",
    "Sea glass",
    "#b0c9d4",
    "sky",
  ],
  [
    "Layers",
    "Atelier Blazer",
    5490,
    "Linen blend",
    "Sand",
    "#b2805a",
    "tailor",
  ],
  [
    "Denim",
    "Indigo Straight",
    2890,
    "Cotton denim",
    "Indigo",
    "#354455",
    "jeans",
  ],
  [
    "Dresses",
    "Cove Mini Dress",
    2490,
    "Cotton voile",
    "Ivory",
    "#f3efe4",
    "sunday",
  ],
  ["Layers", "Wrap Trench", 6490, "Cotton twill", "Camel", "#ae8254", "wrap"],
  [
    "Denim",
    "Highland Jacket",
    3690,
    "Lined denim",
    "Stonewash",
    "#93aaba",
    "jacket",
  ],
  [
    "Tops",
    "Dune Stripe Knit",
    1890,
    "Fine knit",
    "Ochre",
    "#b8813a",
    "stripes",
  ],
  [
    "Dresses",
    "Riviera Wrap",
    3290,
    "Printed voile",
    "Petal",
    "#efc0ac",
    "coast",
  ],
] as const;
const groups = ["All", ...new Set(samples.map((row) => row[0]))];
export function DemoEdit() {
  const [group, filter] = useState("All");
  const [q, search] = useState("");
  return (
    <section className="edit selection sample" id="edit">
      <p className="eyebrow">Client preview · Sample products and prices</p>
      <h2>
        Summer <i>Edit</i>
      </h2>
      <div className="switches">
        <div>
          {groups.map((g) => (
            <button
              key={g}
              aria-pressed={group === g}
              onClick={() => filter(g)}
            >
              {g}
            </button>
          ))}
        </div>
        <input
          type="search"
          id="search"
          aria-label="Search samples"
          placeholder="Search the edit"
          value={q}
          onChange={(e) => search(e.target.value)}
        />
      </div>
      <div className="gridlooks">
        {samples
          .filter(
            ([category, name, , fabric, colour]) =>
              (group === "All" || category === group) &&
              [name, fabric, colour, category]
                .join(" ")
                .toLowerCase()
                .includes(q.trim().toLowerCase()),
          )
          .map(([category, name, rupees, fabric, colour, hex, photo]) => {
            const pricePaise = rupees * 100;
            return (
              <ProductCard
                key={name}
                sampleImage={photo}
                item={{
                  id: photo,
                  name,
                  fabric,
                  pricePaise,
                  slug: photo,
                  variants: (photo === "jeans"
                    ? ["26", "28", "30", "32"]
                    : ["XS", "S", "M", "L", "XL"]
                  ).map((size) => ({
                    colour,
                    size,
                    hex,
                    pricePaise,
                    id: photo + size,
                    available: !(photo === "sky" && size === "XS"),
                  })),
                }}
                category={category}
              />
            );
          })}
      </div>
      <div className="noresults">
        No sample styles match.{" "}
        <button
          onClick={() => {
            filter("All");
            search("");
          }}
        >
          Show all
        </button>
      </div>
      <div className="postcard">
        <Image
          src="/edit/coast.webp"
          alt="Floral dress on a sunlit jetty"
          fill
          sizes="92vw"
        />
        <div>
          <p className="eyebrow">A seaside capsule</p>
          <h2>
            Out of <i>office.</i>
          </h2>
          <a
            href="#edit"
            onClick={() => {
              filter("Dresses");
              search("");
            }}
          >
            Explore dresses <ArrowDownRight size={18} />
          </a>
        </div>
      </div>
    </section>
  );
}
